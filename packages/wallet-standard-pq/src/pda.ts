import { ed25519 } from "@noble/curves/ed25519";
import { sha256 } from "@noble/hashes/sha2";
import {
  ED25519_PUBLIC_KEY_BYTES,
  ML_DSA_44_PUBLIC_KEY_BYTES,
  PDA_MARKER,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  TYPED_SIGNER_SEED,
  type ActiveSignatureScheme,
} from "./constants.js";

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_MAP = new Map<string, number>();
for (let i = 0; i < BASE58_ALPHABET.length; i++) {
  BASE58_MAP.set(BASE58_ALPHABET[i]!, i);
}

/**
 * Encodes arbitrary bytes to Base58 (Bitcoin/Solana alphabet).
 */
export function encodeBase58(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  let leadingZeros = 0;
  while (leadingZeros < bytes.length && bytes[leadingZeros] === 0) {
    leadingZeros++;
  }
  if (leadingZeros === bytes.length) {
    return "1".repeat(leadingZeros);
  }

  const digits: number[] = [0];
  for (let i = leadingZeros; i < bytes.length; i++) {
    let carry = bytes[i]!;
    for (let j = 0; j < digits.length; j++) {
      const val = digits[j]! * 256 + carry;
      digits[j] = val % 58;
      carry = Math.floor(val / 58);
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = Math.floor(carry / 58);
    }
  }

  let out = "1".repeat(leadingZeros);
  for (let i = digits.length - 1; i >= 0; i--) {
    out += BASE58_ALPHABET[digits[i]!];
  }
  return out;
}

/**
 * Decodes a Base58 string to bytes. Throws on invalid characters.
 */
export function decodeBase58(input: string): Uint8Array {
  if (input.length === 0) return new Uint8Array(0);
  let leadingOnes = 0;
  while (leadingOnes < input.length && input[leadingOnes] === "1") {
    leadingOnes++;
  }
  if (leadingOnes === input.length) {
    return new Uint8Array(leadingOnes);
  }

  const bytes: number[] = [0];
  for (let i = leadingOnes; i < input.length; i++) {
    const ch = input[i]!;
    const val = BASE58_MAP.get(ch);
    if (val === undefined) {
      throw new Error(`Invalid Base58 character "${ch}" at index ${i}`);
    }
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      const cur = bytes[j]! * 58 + carry;
      bytes[j] = cur & 0xff;
      carry = cur >> 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }

  // Strip trailing zero if input had non-zero characters
  while (bytes.length > 0 && bytes[bytes.length - 1] === 0 && leadingOnes < input.length) {
    bytes.pop();
  }

  const result = new Uint8Array(leadingOnes + bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    result[leadingOnes + i] = bytes[bytes.length - 1 - i]!;
  }
  return result;
}

export function concatBytes(...arrays: readonly Uint8Array[]): Uint8Array {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

export function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i]! ^ b[i]!;
  }
  return diff === 0;
}

export function toAddressBytes(address: string | Uint8Array): Uint8Array {
  const bytes = typeof address === "string" ? decodeBase58(address) : address;
  if (bytes.length !== 32) {
    throw new Error(`Expected 32-byte Solana address, got ${bytes.length} bytes`);
  }
  return bytes;
}

/**
 * Returns true if the 32-byte candidate decompresses to a valid point on the Ed25519 curve.
 * Mirrors curve25519_dalek CompressedEdwardsY::decompress().is_some().
 */
export function isOnEd25519Curve(bytes: Uint8Array): boolean {
  if (bytes.length !== 32) return false;
  try {
    ed25519.ExtendedPoint.fromHex(bytes);
    return true;
  } catch {
    return false;
  }
}

/**
 * Computes a Solana Program Derived Address for the given seeds and program ID.
 * Throws if any seed exceeds 32 bytes, there are more than 16 seeds, or the
 * resulting hash lies on the Ed25519 curve.
 */
export function createProgramAddress(
  seeds: readonly Uint8Array[],
  programId: Uint8Array
): Uint8Array {
  if (programId.length !== 32) {
    throw new Error(`Program ID must be 32 bytes, got ${programId.length}`);
  }
  if (seeds.length > 16) {
    throw new Error(`Max 16 PDA seeds allowed, got ${seeds.length}`);
  }
  for (let i = 0; i < seeds.length; i++) {
    if (seeds[i]!.length > 32) {
      throw new Error(`Seed ${i} exceeds 32 bytes (${seeds[i]!.length})`);
    }
  }
  const preimage = concatBytes(...seeds, programId, PDA_MARKER);
  const candidate = sha256(preimage);
  if (isOnEd25519Curve(candidate)) {
    throw new Error("Invalid seeds: derived address falls on the Ed25519 curve");
  }
  return candidate;
}

/**
 * Searches bump 255 down to 0 for the canonical off-curve Solana PDA.
 */
export function findProgramAddress(
  seeds: readonly Uint8Array[],
  programId: Uint8Array
): [Uint8Array, number] {
  for (let bump = 255; bump >= 0; bump--) {
    try {
      const address = createProgramAddress([...seeds, new Uint8Array([bump])], programId);
      return [address, bump];
    } catch {
      // On-curve collision, try next bump
    }
  }
  throw new Error("Unable to find a valid off-curve PDA bump");
}

export interface DerivedTypedSignerAddress {
  readonly addressBytes: Uint8Array;
  readonly address: string;
  readonly bump: number;
  readonly isOffCurve: boolean;
}

/**
 * Derives a Solana signer address per SIMD-0759:
 * - Ed25519 (0x00): address is the 32-byte public key itself (bump = 0).
 * - ML-DSA-44 (0x01): System Program PDA with seeds:
 *     [b"typed-signer", &[0x01], &sha256(publicKey), &[bump]]
 *   If bump is omitted, finds the canonical bump (255 down to 0).
 */
export function deriveTypedSignerAddress(
  scheme: ActiveSignatureScheme,
  publicKey: Uint8Array,
  bump?: number
): DerivedTypedSignerAddress {
  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Expected ${ED25519_PUBLIC_KEY_BYTES}-byte Ed25519 public key, got ${publicKey.length}`
      );
    }
    return {
      addressBytes: new Uint8Array(publicKey),
      address: encodeBase58(publicKey),
      bump: 0,
      isOffCurve: !isOnEd25519Curve(publicKey),
    };
  }

  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Expected ${ML_DSA_44_PUBLIC_KEY_BYTES}-byte ML-DSA-44 public key, got ${publicKey.length}`
      );
    }
    const pkHash = sha256(publicKey);
    const baseSeeds = [TYPED_SIGNER_SEED, new Uint8Array([scheme]), pkHash] as const;

    if (bump !== undefined) {
      if (!Number.isInteger(bump) || bump < 0 || bump > 255) {
        throw new Error(`Invalid PDA bump: ${bump}`);
      }
      const addressBytes = createProgramAddress(
        [...baseSeeds, new Uint8Array([bump])],
        SYSTEM_PROGRAM_ID_BYTES
      );
      return {
        addressBytes,
        address: encodeBase58(addressBytes),
        bump,
        isOffCurve: true,
      };
    }

    const [addressBytes, foundBump] = findProgramAddress(baseSeeds, SYSTEM_PROGRAM_ID_BYTES);
    return {
      addressBytes,
      address: encodeBase58(addressBytes),
      bump: foundBump,
      isOffCurve: true,
    };
  }

  throw new Error(`Unsupported signature scheme: ${String(scheme)}`);
}

export interface TypedSignerAddressCheck {
  readonly valid: boolean;
  readonly reason?: string;
  readonly derivedAddress?: string;
}

/**
 * Verifies that a 32-byte Solana address matches (scheme, publicKey, bump)
 * and satisfies the SIMD-0759 off-curve invariant for ML-DSA-44.
 */
export function verifyTypedSignerAddress(
  address: string | Uint8Array,
  scheme: ActiveSignatureScheme,
  publicKey: Uint8Array,
  bump: number
): TypedSignerAddressCheck {
  let expectedBytes: Uint8Array;
  try {
    expectedBytes = toAddressBytes(address);
  } catch (err) {
    return { valid: false, reason: (err as Error).message };
  }

  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      return {
        valid: false,
        reason: `Invalid Ed25519 public key length: ${publicKey.length}`,
      };
    }
    const matches = bytesEqual(expectedBytes, publicKey);
    return matches
      ? { valid: true, derivedAddress: encodeBase58(publicKey) }
      : {
          valid: false,
          reason: "Ed25519 public key does not match account address",
          derivedAddress: encodeBase58(publicKey),
        };
  }

  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      return {
        valid: false,
        reason: `Invalid ML-DSA-44 public key length: ${publicKey.length} (expected ${ML_DSA_44_PUBLIC_KEY_BYTES})`,
      };
    }
    if (!Number.isInteger(bump) || bump < 0 || bump > 255) {
      return { valid: false, reason: `Invalid PDA bump: ${bump}` };
    }
    if (isOnEd25519Curve(expectedBytes)) {
      return {
        valid: false,
        reason: "ML-DSA-44 signer address violates SIMD-0759 off-curve PDA invariant",
      };
    }
    try {
      const derived = deriveTypedSignerAddress(scheme, publicKey, bump);
      if (!bytesEqual(expectedBytes, derived.addressBytes)) {
        return {
          valid: false,
          reason: "Derived ML-DSA-44 PDA does not match claimed account address",
          derivedAddress: derived.address,
        };
      }
      return { valid: true, derivedAddress: derived.address };
    } catch (err) {
      return { valid: false, reason: (err as Error).message };
    }
  }

  return { valid: false, reason: `Unsupported signature scheme: ${String(scheme)}` };
}
