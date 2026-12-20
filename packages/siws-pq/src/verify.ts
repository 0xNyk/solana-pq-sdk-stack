import { ed25519 } from "@noble/curves/ed25519";
import {
  ED25519_PUBLIC_KEY_BYTES,
  ED25519_SIGNATURE_BYTES,
  ML_DSA_44_PUBLIC_KEY_BYTES,
  ML_DSA_44_SIGNATURE_BYTES,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  isOnEd25519Curve,
  mlDsa44Verify,
  toAddressBytes,
  verifyTypedSignerAddress,
  type ActiveSignatureScheme,
  type SolanaSignInPQInput,
  type SolanaSignInPQOutput,
} from "@solana/wallet-standard-pq";
import { parseSignInMessagePQ, type SignInMessagePQFields } from "./message.js";

export interface VerifySignInPQOptions {
  /** Override current timestamp (ms) for expirationTime / notBefore checks. */
  readonly nowMs?: number;
  /**
   * Optional explicit FIPS 204 signing context override for ML-DSA-44.
   * Per SIMD-0759, defaults to the 32-byte signer address.
   */
  readonly contextOverride?: Uint8Array;
}

export interface VerifySignInPQChecks {
  readonly schemeConsistent: boolean;
  readonly addressMatchesPda: boolean;
  readonly offCurveInvariant: boolean;
  readonly messageMatchesInput: boolean;
  readonly timeWindowValid: boolean;
  readonly signatureValid: boolean;
}

export interface VerifySignInPQResult {
  readonly valid: boolean;
  readonly schemeId?: ActiveSignatureScheme;
  readonly signatureType?: "ed25519" | "ml-dsa-44";
  readonly address?: string;
  readonly parsed?: SignInMessagePQFields;
  readonly reason?: string;
  readonly checks: VerifySignInPQChecks;
}

/**
 * Verifies a Post-Quantum Sign-In With Solana (SIWS-PQ) output for both
 * legacy Ed25519 (0x00) and SIMD-0759 ML-DSA-44 (0x01) accounts.
 */
export function verifySignInPQ(
  input: SolanaSignInPQInput,
  output: SolanaSignInPQOutput,
  options?: VerifySignInPQOptions
): VerifySignInPQResult {
  const checks = {
    schemeConsistent: false,
    addressMatchesPda: false,
    offCurveInvariant: false,
    messageMatchesInput: false,
    timeWindowValid: false,
    signatureValid: false,
  };

  const fail = (reason: string, parsed?: SignInMessagePQFields): VerifySignInPQResult => ({
    valid: false,
    schemeId: output.schemeId,
    signatureType: output.signatureType,
    address: output.account?.address,
    parsed,
    reason,
    checks,
  });

  // 1. Validate scheme consistency
  const isEd25519 =
    output.signatureType === "ed25519" && output.schemeId === SIGNATURE_SCHEME_ED25519;
  const isMlDsa44 =
    output.signatureType === "ml-dsa-44" && output.schemeId === SIGNATURE_SCHEME_ML_DSA_44;
  if (!isEd25519 && !isMlDsa44) {
    return fail(
      `Inconsistent or unsupported signatureType/schemeId: ${String(output.signatureType)} / ${String(output.schemeId)}`
    );
  }
  checks.schemeConsistent = true;

  // 2. Parse signed message and validate against input expectations
  let parsed: SignInMessagePQFields;
  try {
    parsed = parseSignInMessagePQ(output.signedMessage);
  } catch (err) {
    return fail(`Failed to parse signed SIWS message: ${(err as Error).message}`);
  }

  if (parsed.address !== output.account.address) {
    return fail(
      `Signed message address (${parsed.address}) does not match account address (${output.account.address})`,
      parsed
    );
  }
  if (input.address && parsed.address !== input.address) {
    return fail(`Address mismatch: expected ${input.address}, got ${parsed.address}`, parsed);
  }
  if (input.domain && parsed.domain !== input.domain) {
    return fail(`Domain mismatch: expected ${input.domain}, got ${parsed.domain}`, parsed);
  }
  if (input.nonce && parsed.nonce !== input.nonce) {
    return fail(`Nonce mismatch: expected ${input.nonce}, got ${parsed.nonce ?? "(none)"}`, parsed);
  }
  if (input.statement && parsed.statement !== input.statement) {
    return fail("Statement mismatch between SIWS input and signed message", parsed);
  }
  if (input.uri && parsed.uri !== input.uri) {
    return fail(`URI mismatch: expected ${input.uri}, got ${parsed.uri ?? "(none)"}`, parsed);
  }
  if (input.chainId && parsed.chainId !== input.chainId) {
    return fail(`Chain ID mismatch: expected ${input.chainId}, got ${parsed.chainId ?? "(none)"}`, parsed);
  }
  checks.messageMatchesInput = true;

  // 3. Validate time window if timestamps are present
  const now = options?.nowMs ?? Date.now();
  if (parsed.expirationTime) {
    const exp = Date.parse(parsed.expirationTime);
    if (Number.isNaN(exp) || now > exp) {
      return fail(`SIWS message expired at ${parsed.expirationTime}`, parsed);
    }
  }
  if (parsed.notBefore) {
    const nbf = Date.parse(parsed.notBefore);
    if (Number.isNaN(nbf) || now < nbf) {
      return fail(`SIWS message not valid before ${parsed.notBefore}`, parsed);
    }
  }
  checks.timeWindowValid = true;

  // 4. Decode 32-byte address
  let addressBytes: Uint8Array;
  try {
    addressBytes = toAddressBytes(output.account.address);
  } catch (err) {
    return fail((err as Error).message, parsed);
  }

  // 5. Scheme-specific address binding + cryptographic verification
  if (isEd25519) {
    if (output.publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      return fail(`Invalid Ed25519 publicKey length: ${output.publicKey.length}`, parsed);
    }
    if (output.signature.length !== ED25519_SIGNATURE_BYTES) {
      return fail(`Invalid Ed25519 signature length: ${output.signature.length}`, parsed);
    }
    const addrCheck = verifyTypedSignerAddress(
      addressBytes,
      SIGNATURE_SCHEME_ED25519,
      output.publicKey,
      0
    );
    if (!addrCheck.valid) {
      return fail(addrCheck.reason ?? "Ed25519 address mismatch", parsed);
    }
    checks.addressMatchesPda = true;
    checks.offCurveInvariant = true; // N/A for Ed25519 (on-curve by construction)

    let sigOk = false;
    try {
      sigOk = ed25519.verify(output.signature, output.signedMessage, output.publicKey, {
        zip215: false,
      });
    } catch {
      sigOk = false;
    }
    if (!sigOk) {
      return fail("Ed25519 signature verification failed", parsed);
    }
    checks.signatureValid = true;
    return {
      valid: true,
      schemeId: SIGNATURE_SCHEME_ED25519,
      signatureType: "ed25519",
      address: output.account.address,
      parsed,
      checks,
    };
  }

  // ML-DSA-44 path (SIMD-0759)
  if (output.publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
    return fail(
      `Invalid ML-DSA-44 publicKey length: ${output.publicKey.length} (expected ${ML_DSA_44_PUBLIC_KEY_BYTES})`,
      parsed
    );
  }
  if (output.signature.length !== ML_DSA_44_SIGNATURE_BYTES) {
    return fail(
      `Invalid ML-DSA-44 signature length: ${output.signature.length} (expected ${ML_DSA_44_SIGNATURE_BYTES})`,
      parsed
    );
  }

  if (isOnEd25519Curve(addressBytes)) {
    return fail("ML-DSA-44 account address must be off-curve (SIMD-0759 PDA invariant)", parsed);
  }
  checks.offCurveInvariant = true;

  const addrCheck = verifyTypedSignerAddress(
    addressBytes,
    SIGNATURE_SCHEME_ML_DSA_44,
    output.publicKey,
    output.bump
  );
  if (!addrCheck.valid) {
    return fail(addrCheck.reason ?? "ML-DSA-44 PDA derivation mismatch", parsed);
  }
  checks.addressMatchesPda = true;

  // FIPS 204 ML-DSA-44 pure mode with context = 32-byte signer address
  const context = options?.contextOverride ?? addressBytes;
  let sigOk = false;
  try {
    sigOk = mlDsa44Verify(output.publicKey, output.signedMessage, output.signature, context);
  } catch {
    sigOk = false;
  }
  if (!sigOk) {
    return fail("FIPS 204 ML-DSA-44 signature verification failed", parsed);
  }
  checks.signatureValid = true;

  return {
    valid: true,
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    signatureType: "ml-dsa-44",
    address: output.account.address,
    parsed,
    checks,
  };
}
