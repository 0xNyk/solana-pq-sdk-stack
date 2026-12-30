import { ed25519 } from "@noble/curves/ed25519";
import { blake3 } from "@noble/hashes/blake3";
import { mlDsa44Verify } from "./mldsa.js";
import {
  CONFIG_MASK_COMPUTE_UNIT_LIMIT,
  CONFIG_MASK_HEAP_SIZE,
  CONFIG_MASK_KNOWN_BITS,
  CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE,
  CONFIG_MASK_PRIORITY_FEE,
  ED25519_SIGNATURE_BYTES,
  ED25519_TYPED_SLOT_BYTES,
  MAX_TX_V2_ACCOUNTS,
  MAX_TX_V2_INSTRUCTIONS,
  MAX_TX_V2_SIGNATURES,
  MAX_TX_V2_SIZE,
  ML_DSA_44_PUBLIC_KEY_BYTES,
  ML_DSA_44_SIGNATURE_BYTES,
  ML_DSA_44_TYPED_SLOT_BYTES,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  TX_V2_HEAP_SIZE_ALIGNMENT,
  V2_MESSAGE_PREFIX,
  type ActiveSignatureScheme,
} from "./constants.js";
import { encodeBase58, verifyTypedSignerAddress } from "./pda.js";

export interface MessageHeaderV2 {
  readonly numRequiredSignatures: number;
  readonly numReadonlySignedAccounts: number;
  readonly numReadonlyUnsignedAccounts: number;
}

export interface TransactionConfigV2 {
  readonly priorityFee?: bigint;
  readonly computeUnitLimit?: number;
  readonly loadedAccountsDataSizeLimit?: number;
  readonly heapSize?: number;
}

export interface CompiledInstructionV2 {
  readonly programIdIndex: number;
  readonly accountKeyIndexes: Uint8Array;
  readonly data: Uint8Array;
}

export interface MessageV2 {
  readonly header: MessageHeaderV2;
  readonly config: TransactionConfigV2;
  /** 32-byte recent blockhash or durable nonce hash. */
  readonly lifetimeSpecifier: Uint8Array;
  /** Static account keys (each 32 bytes). First numRequiredSignatures are signers. */
  readonly accountKeys: readonly Uint8Array[];
  readonly instructions: readonly CompiledInstructionV2[];
}

export interface TypedSignatureEntry {
  readonly scheme: ActiveSignatureScheme;
  /** 0 for Ed25519, canonical PDA bump (0..255) for ML-DSA-44. */
  readonly bump: number;
  /** Empty (0 B) for Ed25519 wire slot, 1312 B for ML-DSA-44. */
  readonly publicKey: Uint8Array;
  /** 64 B for Ed25519, 2420 B for ML-DSA-44. */
  readonly signature: Uint8Array;
}

export interface TransactionV2 {
  readonly message: MessageV2;
  readonly signatures: readonly TypedSignatureEntry[];
}

export function encodeConfigMask(config: TransactionConfigV2): number {
  let mask = 0;
  if (config.priorityFee !== undefined) mask |= CONFIG_MASK_PRIORITY_FEE;
  if (config.computeUnitLimit !== undefined) mask |= CONFIG_MASK_COMPUTE_UNIT_LIMIT;
  if (config.loadedAccountsDataSizeLimit !== undefined) {
    mask |= CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE;
  }
  if (config.heapSize !== undefined) mask |= CONFIG_MASK_HEAP_SIZE;
  return mask >>> 0;
}

export function computeConfigValuesSize(config: TransactionConfigV2): number {
  let size = 0;
  if (config.priorityFee !== undefined) size += 8;
  if (config.computeUnitLimit !== undefined) size += 4;
  if (config.loadedAccountsDataSizeLimit !== undefined) size += 4;
  if (config.heapSize !== undefined) size += 4;
  return size;
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i]!.toString(16).padStart(2, "0");
  }
  return out;
}

const MAX_U32 = 0xffff_ffff;
const MAX_U64 = 0xffff_ffff_ffff_ffffn;

function assertUintRange(value: number, min: number, max: number, label: string): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be an integer in [${min}, ${max}], got ${value}`);
  }
}

function validateHeaderAndCounts(
  header: MessageHeaderV2,
  numAddresses: number,
  numInstructions: number
): void {
  assertUintRange(header.numRequiredSignatures, 0, 255, "header.numRequiredSignatures");
  assertUintRange(header.numReadonlySignedAccounts, 0, 255, "header.numReadonlySignedAccounts");
  assertUintRange(header.numReadonlyUnsignedAccounts, 0, 255, "header.numReadonlyUnsignedAccounts");

  if (header.numRequiredSignatures < 1) {
    throw new Error(
      `V2 message must require at least 1 signature (got ${header.numRequiredSignatures})`
    );
  }
  if (header.numRequiredSignatures > MAX_TX_V2_SIGNATURES) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_SIGNATURES} required signatures, got ${header.numRequiredSignatures}`
    );
  }
  if (numAddresses > MAX_TX_V2_ACCOUNTS) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_ACCOUNTS} account keys, got ${numAddresses}`
    );
  }
  if (numInstructions > MAX_TX_V2_INSTRUCTIONS) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_INSTRUCTIONS} instructions, got ${numInstructions}`
    );
  }
  if (header.numRequiredSignatures > numAddresses) {
    throw new Error(
      `numRequiredSignatures (${header.numRequiredSignatures}) exceeds accountKeys length (${numAddresses})`
    );
  }
  if (header.numReadonlySignedAccounts >= header.numRequiredSignatures) {
    throw new Error(
      `numReadonlySignedAccounts (${header.numReadonlySignedAccounts}) must be less than numRequiredSignatures (${header.numRequiredSignatures}); fee payer must be writable`
    );
  }
  if (header.numRequiredSignatures + header.numReadonlyUnsignedAccounts > numAddresses) {
    throw new Error(
      `Header account counts (${header.numRequiredSignatures} required signers + ${header.numReadonlyUnsignedAccounts} readonly unsigned) exceed accountKeys length (${numAddresses})`
    );
  }
}

/**
 * Validates all SIMD-0759 / Agave v5.0 structural and sanitization invariants
 * on a MessageV2 (shared by serializer and deserializer).
 */
export function validateMessageV2(message: MessageV2): void {
  if (message.lifetimeSpecifier.length !== 32) {
    throw new Error(
      `lifetimeSpecifier must be 32 bytes, got ${message.lifetimeSpecifier.length}`
    );
  }

  validateHeaderAndCounts(
    message.header,
    message.accountKeys.length,
    message.instructions.length
  );

  const seenKeys = new Set<string>();
  for (let i = 0; i < message.accountKeys.length; i++) {
    const key = message.accountKeys[i]!;
    if (key.length !== 32) {
      throw new Error(`Account key ${i} must be 32 bytes`);
    }
    const keyHex = bytesToHex(key);
    if (seenKeys.has(keyHex)) {
      throw new Error(`Duplicate account key at index ${i}: ${encodeBase58(key)}`);
    }
    seenKeys.add(keyHex);
  }

  if (message.config.priorityFee !== undefined) {
    if (
      typeof message.config.priorityFee !== "bigint" ||
      message.config.priorityFee < 0n ||
      message.config.priorityFee > MAX_U64
    ) {
      throw new Error(
        `priorityFee must be a u64 bigint in [0, ${MAX_U64}], got ${String(message.config.priorityFee)}`
      );
    }
  }
  if (message.config.computeUnitLimit !== undefined) {
    assertUintRange(message.config.computeUnitLimit, 0, MAX_U32, "config.computeUnitLimit");
  }
  if (message.config.loadedAccountsDataSizeLimit !== undefined) {
    assertUintRange(
      message.config.loadedAccountsDataSizeLimit,
      0,
      MAX_U32,
      "config.loadedAccountsDataSizeLimit"
    );
  }
  if (message.config.heapSize !== undefined) {
    assertUintRange(message.config.heapSize, 0, MAX_U32, "config.heapSize");
    if (message.config.heapSize % TX_V2_HEAP_SIZE_ALIGNMENT !== 0) {
      throw new Error(`heapSize must be a multiple of ${TX_V2_HEAP_SIZE_ALIGNMENT}`);
    }
  }

  const numAddresses = message.accountKeys.length;
  for (let ixIdx = 0; ixIdx < message.instructions.length; ixIdx++) {
    const ix = message.instructions[ixIdx]!;
    if (
      !Number.isInteger(ix.programIdIndex) ||
      ix.programIdIndex < 0 ||
      ix.programIdIndex >= numAddresses
    ) {
      throw new Error(
        `Instruction ${ixIdx} programIdIndex (${ix.programIdIndex}) is out of range for ${numAddresses} account keys`
      );
    }
    if (ix.programIdIndex === 0) {
      throw new Error(
        `Instruction ${ixIdx} cannot use fee payer (index 0) as programIdIndex`
      );
    }
    if (ix.accountKeyIndexes.length > 255) {
      throw new Error("Instruction accountKeyIndexes exceeds u8 max (255)");
    }
    if (ix.data.length > 65535) {
      throw new Error("Instruction data exceeds u16 max (65535)");
    }
    for (let j = 0; j < ix.accountKeyIndexes.length; j++) {
      const accIdx = ix.accountKeyIndexes[j]!;
      if (!Number.isInteger(accIdx) || accIdx < 0 || accIdx >= numAddresses) {
        throw new Error(
          `Instruction ${ixIdx} account key index (${accIdx}) is out of range for ${numAddresses} account keys`
        );
      }
    }
  }
}

/**
 * Serializes a SIMD-0759 V2 message starting with V2_PREFIX (0x82).
 * Signers sign these bytes directly. The transaction ID also uses a domain prefix.
 */
export function serializeMessageV2(message: MessageV2): Uint8Array {
  validateMessageV2(message);

  const fixedHeaderSize = 1 + 3 + 4 + 32 + 1 + 1; // 42 B (prefix + header + mask + hash + numIx + numKeys)
  const keysSize = message.accountKeys.length * 32;
  const configSize = computeConfigValuesSize(message.config);
  let ixHeadersSize = 0;
  let ixBodiesSize = 0;
  for (const ix of message.instructions) {
    ixHeadersSize += 4; // program_id_index (1) + num_accounts (1) + data_len (2 LE)
    ixBodiesSize += ix.accountKeyIndexes.length + ix.data.length;
  }

  const totalSize = fixedHeaderSize + keysSize + configSize + ixHeadersSize + ixBodiesSize;
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  let offset = 0;

  // Version byte (0x82)
  out[offset++] = V2_MESSAGE_PREFIX;

  // MessageHeader (3 B)
  out[offset++] = message.header.numRequiredSignatures & 0xff;
  out[offset++] = message.header.numReadonlySignedAccounts & 0xff;
  out[offset++] = message.header.numReadonlyUnsignedAccounts & 0xff;

  // TransactionConfigMask (u32 LE, 4 B)
  view.setUint32(offset, encodeConfigMask(message.config), true);
  offset += 4;

  // lifetime_specifier (32 B)
  out.set(message.lifetimeSpecifier, offset);
  offset += 32;

  // num_instructions (u8), num_addresses (u8)
  out[offset++] = message.instructions.length;
  out[offset++] = message.accountKeys.length;

  // account_keys
  for (const key of message.accountKeys) {
    out.set(key, offset);
    offset += 32;
  }

  // config values in canonical order
  if (message.config.priorityFee !== undefined) {
    view.setBigUint64(offset, message.config.priorityFee, true);
    offset += 8;
  }
  if (message.config.computeUnitLimit !== undefined) {
    view.setUint32(offset, message.config.computeUnitLimit, true);
    offset += 4;
  }
  if (message.config.loadedAccountsDataSizeLimit !== undefined) {
    view.setUint32(offset, message.config.loadedAccountsDataSizeLimit, true);
    offset += 4;
  }
  if (message.config.heapSize !== undefined) {
    view.setUint32(offset, message.config.heapSize, true);
    offset += 4;
  }

  // instruction headers
  for (const ix of message.instructions) {
    out[offset++] = ix.programIdIndex & 0xff;
    out[offset++] = ix.accountKeyIndexes.length & 0xff;
    view.setUint16(offset, ix.data.length, true);
    offset += 2;
  }

  // instruction bodies
  for (const ix of message.instructions) {
    out.set(ix.accountKeyIndexes, offset);
    offset += ix.accountKeyIndexes.length;
    out.set(ix.data, offset);
    offset += ix.data.length;
  }

  return out;
}

/**
 * Deserializes a SIMD-0759 V2 message starting at offset.
 */
export function deserializeMessageV2(
  bytes: Uint8Array,
  startOffset = 0
): { message: MessageV2; bytesRead: number } {
  if (!Number.isInteger(startOffset) || startOffset < 0 || startOffset > bytes.length) {
    throw new Error(`Invalid startOffset: ${startOffset}`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = startOffset;

  if (bytes.length - offset < 42) {
    throw new Error("Truncated V2 message header");
  }
  const prefix = bytes[offset++]!;
  if (prefix !== V2_MESSAGE_PREFIX) {
    throw new Error(`Expected V2 prefix 0x82, got 0x${prefix.toString(16)}`);
  }

  const header: MessageHeaderV2 = {
    numRequiredSignatures: bytes[offset++]!,
    numReadonlySignedAccounts: bytes[offset++]!,
    numReadonlyUnsignedAccounts: bytes[offset++]!,
  };

  const mask = view.getUint32(offset, true);
  offset += 4;

  if (((mask | CONFIG_MASK_KNOWN_BITS) >>> 0) !== CONFIG_MASK_KNOWN_BITS) {
    throw new Error(`Unknown TransactionConfigMask bits: 0x${mask.toString(16)}`);
  }
  const pfBits = mask & CONFIG_MASK_PRIORITY_FEE;
  if (pfBits !== 0 && pfBits !== CONFIG_MASK_PRIORITY_FEE) {
    throw new Error("Invalid priority fee config mask bits (both bits 0-1 must be set)");
  }

  const lifetimeSpecifier = bytes.slice(offset, offset + 32);
  offset += 32;

  const numInstructions = bytes[offset++]!;
  const numAddresses = bytes[offset++]!;

  validateHeaderAndCounts(header, numAddresses, numInstructions);

  const keysEnd = offset + numAddresses * 32;
  if (keysEnd > bytes.length) {
    throw new Error("Truncated V2 message account keys");
  }
  const accountKeys: Uint8Array[] = [];
  for (let i = 0; i < numAddresses; i++) {
    accountKeys.push(bytes.slice(offset, offset + 32));
    offset += 32;
  }

  let priorityFee: bigint | undefined;
  let computeUnitLimit: number | undefined;
  let loadedAccountsDataSizeLimit: number | undefined;
  let heapSize: number | undefined;

  if ((mask & CONFIG_MASK_PRIORITY_FEE) === CONFIG_MASK_PRIORITY_FEE) {
    if (offset + 8 > bytes.length) throw new Error("Truncated priorityFee config");
    priorityFee = view.getBigUint64(offset, true);
    offset += 8;
  }
  if ((mask & CONFIG_MASK_COMPUTE_UNIT_LIMIT) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated computeUnitLimit config");
    computeUnitLimit = view.getUint32(offset, true);
    offset += 4;
  }
  if ((mask & CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated loadedAccountsDataSizeLimit config");
    loadedAccountsDataSizeLimit = view.getUint32(offset, true);
    offset += 4;
  }
  if ((mask & CONFIG_MASK_HEAP_SIZE) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated heapSize config");
    heapSize = view.getUint32(offset, true);
    offset += 4;
  }

  const ixMeta: Array<{ programIdIndex: number; numAccounts: number; dataLen: number }> = [];
  if (offset + numInstructions * 4 > bytes.length) {
    throw new Error("Truncated V2 instruction headers");
  }
  for (let i = 0; i < numInstructions; i++) {
    const programIdIndex = bytes[offset++]!;
    const numAccounts = bytes[offset++]!;
    const dataLen = view.getUint16(offset, true);
    offset += 2;
    ixMeta.push({ programIdIndex, numAccounts, dataLen });
  }

  const instructions: CompiledInstructionV2[] = [];
  for (const meta of ixMeta) {
    if (offset + meta.numAccounts + meta.dataLen > bytes.length) {
      throw new Error("Truncated V2 instruction body");
    }
    const accountKeyIndexes = bytes.slice(offset, offset + meta.numAccounts);
    offset += meta.numAccounts;
    const data = bytes.slice(offset, offset + meta.dataLen);
    offset += meta.dataLen;
    instructions.push({
      programIdIndex: meta.programIdIndex,
      accountKeyIndexes,
      data,
    });
  }

  const message: MessageV2 = {
    header,
    config: { priorityFee, computeUnitLimit, loadedAccountsDataSizeLimit, heapSize },
    lifetimeSpecifier,
    accountKeys,
    instructions,
  };
  validateMessageV2(message);

  return {
    message,
    bytesRead: offset - startOffset,
  };
}

/**
 * Serializes a single scheme-prefixed TypedSignature wire slot:
 * - Ed25519 (0x00): [0x00, sig(64)] = 65 B
 * - ML-DSA-44 (0x01): [0x01, bump(1), pk(1312), sig(2420)] = 3734 B
 */
export function serializeTypedSignature(entry: TypedSignatureEntry): Uint8Array {
  if (entry.scheme === SIGNATURE_SCHEME_ED25519) {
    if (entry.signature.length !== ED25519_SIGNATURE_BYTES) {
      throw new Error(
        `Invalid Ed25519 signature length: ${entry.signature.length} (expected 64)`
      );
    }
    const out = new Uint8Array(ED25519_TYPED_SLOT_BYTES);
    out[0] = SIGNATURE_SCHEME_ED25519;
    out.set(entry.signature, 1);
    return out;
  }

  if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (!Number.isInteger(entry.bump) || entry.bump < 0 || entry.bump > 255) {
      throw new Error(`Invalid ML-DSA-44 bump: ${entry.bump}`);
    }
    if (entry.publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Invalid ML-DSA-44 publicKey length: ${entry.publicKey.length} (expected 1312)`
      );
    }
    if (entry.signature.length !== ML_DSA_44_SIGNATURE_BYTES) {
      throw new Error(
        `Invalid ML-DSA-44 signature length: ${entry.signature.length} (expected 2420)`
      );
    }
    const out = new Uint8Array(ML_DSA_44_TYPED_SLOT_BYTES);
    out[0] = SIGNATURE_SCHEME_ML_DSA_44;
    out[1] = entry.bump & 0xff;
    out.set(entry.publicKey, 2);
    out.set(entry.signature, 2 + ML_DSA_44_PUBLIC_KEY_BYTES);
    return out;
  }

  throw new Error(`Unsupported signature scheme: ${String(entry.scheme)}`);
}

export function deserializeTypedSignature(
  bytes: Uint8Array,
  startOffset = 0
): { entry: TypedSignatureEntry; bytesRead: number } {
  if (!Number.isInteger(startOffset) || startOffset < 0 || startOffset >= bytes.length) {
    throw new Error("Truncated typed signature: missing scheme byte");
  }
  const scheme = bytes[startOffset]!;

  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (startOffset + ED25519_TYPED_SLOT_BYTES > bytes.length) {
      throw new Error("Truncated Ed25519 typed signature");
    }
    const signature = bytes.slice(startOffset + 1, startOffset + ED25519_TYPED_SLOT_BYTES);
    return {
      entry: {
        scheme: SIGNATURE_SCHEME_ED25519,
        bump: 0,
        publicKey: new Uint8Array(0),
        signature,
      },
      bytesRead: ED25519_TYPED_SLOT_BYTES,
    };
  }

  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (startOffset + ML_DSA_44_TYPED_SLOT_BYTES > bytes.length) {
      throw new Error("Truncated ML-DSA-44 typed signature");
    }
    const bump = bytes[startOffset + 1]!;
    const pkStart = startOffset + 2;
    const sigStart = pkStart + ML_DSA_44_PUBLIC_KEY_BYTES;
    const publicKey = bytes.slice(pkStart, sigStart);
    const signature = bytes.slice(sigStart, sigStart + ML_DSA_44_SIGNATURE_BYTES);
    return {
      entry: {
        scheme: SIGNATURE_SCHEME_ML_DSA_44,
        bump,
        publicKey,
        signature,
      },
      bytesRead: ML_DSA_44_TYPED_SLOT_BYTES,
    };
  }

  throw new Error(`Unknown signature scheme discriminant: 0x${scheme.toString(16)}`);
}

const TX_MESSAGE_HASH_PREFIX = new TextEncoder().encode("solana-tx-message-v1");

/** Matches VersionedMessage::txid_raw_message in the Edgenet Rust SDK. */
export function computeTransactionV2Id(serializedMessageV2: Uint8Array): Uint8Array {
  return blake3.create().update(TX_MESSAGE_HASH_PREFIX).update(serializedMessageV2).digest();
}

function validateTypedSignatureSignerBinding(
  entry: TypedSignatureEntry,
  signerAddressBytes: Uint8Array,
  slotIndex: number
): void {
  if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    const addrCheck = verifyTypedSignerAddress(
      signerAddressBytes,
      SIGNATURE_SCHEME_ML_DSA_44,
      entry.publicKey,
      entry.bump
    );
    if (!addrCheck.valid) {
      throw new Error(
        `Signature slot ${slotIndex}: ${addrCheck.reason ?? "ML-DSA-44 public key does not derive signer address"}`
      );
    }
  }
}

/**
 * Serializes a complete SIMD-0759 TxV2 wire payload:
 *   [SerializedMessageV2] || [TypedSignature_0] || ... || [TypedSignature_(n-1)]
 */
export function serializeTransactionV2(
  tx: TransactionV2,
  options?: { allowOversize?: boolean }
): Uint8Array {
  const msgBytes = serializeMessageV2(tx.message);
  if (tx.signatures.length !== tx.message.header.numRequiredSignatures) {
    throw new Error(
      `Signature count (${tx.signatures.length}) must equal numRequiredSignatures (${tx.message.header.numRequiredSignatures})`
    );
  }
  const sigChunks = tx.signatures.map((s, i) => {
    validateTypedSignatureSignerBinding(s, tx.message.accountKeys[i]!, i);
    return serializeTypedSignature(s);
  });
  let total = msgBytes.length;
  for (const chunk of sigChunks) total += chunk.length;

  if (!options?.allowOversize && total > MAX_TX_V2_SIZE) {
    throw new Error(
      `Serialized TxV2 size (${total} B) exceeds SIMD-0742 limit (${MAX_TX_V2_SIZE} B)`
    );
  }

  const out = new Uint8Array(total);
  out.set(msgBytes, 0);
  let offset = msgBytes.length;
  for (const chunk of sigChunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function deserializeTransactionV2Internal(
  bytes: Uint8Array,
  options?: { allowOversize?: boolean }
): { transaction: TransactionV2; messageBytes: number } {
  if (!options?.allowOversize && bytes.length > MAX_TX_V2_SIZE) {
    throw new Error(
      `Serialized TxV2 size (${bytes.length} B) exceeds SIMD-0742 limit (${MAX_TX_V2_SIZE} B)`
    );
  }
  const { message, bytesRead: msgBytesLen } = deserializeMessageV2(bytes, 0);
  let offset = msgBytesLen;
  const signatures: TypedSignatureEntry[] = [];

  for (let i = 0; i < message.header.numRequiredSignatures; i++) {
    const { entry, bytesRead } = deserializeTypedSignature(bytes, offset);
    validateTypedSignatureSignerBinding(entry, message.accountKeys[i]!, i);
    signatures.push(entry);
    offset += bytesRead;
  }

  if (offset !== bytes.length) {
    throw new Error(
      `Trailing bytes in TxV2 wire payload: consumed ${offset} B of ${bytes.length} B`
    );
  }

  return {
    transaction: { message, signatures },
    messageBytes: msgBytesLen,
  };
}

/**
 * Deserializes a SIMD-0759 TxV2 wire payload with exact-consumption enforcement
 * (rejects trailing bytes, matching wincode::deserialize_exact in Agave v5.0),
 * SIMD-0742 size cap enforcement, message sanitization, and ML-DSA-44 signer PDA binding.
 */
export function deserializeTransactionV2(
  bytes: Uint8Array,
  options?: { allowOversize?: boolean }
): TransactionV2 {
  return deserializeTransactionV2Internal(bytes, options).transaction;
}

export interface TxV2SignatureSlotBreakdown {
  readonly index: number;
  readonly signerAddress: string;
  readonly scheme: ActiveSignatureScheme;
  readonly schemeName: "ed25519" | "ml-dsa-44";
  readonly offset: number;
  readonly bytes: number;
  readonly bump: number;
  readonly inlinePublicKeyBytes: number;
  readonly signatureBytes: number;
}

export interface TxV2ByteBreakdown {
  readonly totalBytes: number;
  readonly maxTxV2Bytes: number;
  readonly remainingUnder8KB: number;
  readonly messageBytes: number;
  readonly signaturesBytes: number;
  readonly txidHex: string;
  readonly sections: {
    readonly prefixBytes: number;
    readonly headerBytes: number;
    readonly configMaskBytes: number;
    readonly lifetimeSpecifierBytes: number;
    readonly countsBytes: number;
    readonly accountKeysBytes: number;
    readonly configValuesBytes: number;
    readonly instructionHeadersBytes: number;
    readonly instructionBodiesBytes: number;
  };
  readonly signatureSlots: readonly TxV2SignatureSlotBreakdown[];
}

/**
 * Produces an exact byte-level breakdown of a serialized TxV2 wire transaction.
 */
export function inspectTransactionV2Bytes(
  wireBytes: Uint8Array,
  options?: { allowOversize?: boolean }
): TxV2ByteBreakdown {
  const { transaction: tx, messageBytes } = deserializeTransactionV2Internal(wireBytes, options);
  const { message } = tx;
  const txid = computeTransactionV2Id(wireBytes.subarray(0, messageBytes));

  const accountKeysBytes = message.accountKeys.length * 32;
  const configValuesBytes = computeConfigValuesSize(message.config);
  const instructionHeadersBytes = message.instructions.length * 4;
  let instructionBodiesBytes = 0;
  for (const ix of message.instructions) {
    instructionBodiesBytes += ix.accountKeyIndexes.length + ix.data.length;
  }

  const signatureSlots: TxV2SignatureSlotBreakdown[] = [];
  let offset = messageBytes;
  for (let i = 0; i < tx.signatures.length; i++) {
    const sig = tx.signatures[i]!;
    const slotBytes =
      sig.scheme === SIGNATURE_SCHEME_ED25519
        ? ED25519_TYPED_SLOT_BYTES
        : ML_DSA_44_TYPED_SLOT_BYTES;
    const signerKey = message.accountKeys[i];
    signatureSlots.push({
      index: i,
      signerAddress: signerKey ? encodeBase58(signerKey) : "(missing)",
      scheme: sig.scheme,
      schemeName: sig.scheme === SIGNATURE_SCHEME_ED25519 ? "ed25519" : "ml-dsa-44",
      offset,
      bytes: slotBytes,
      bump: sig.bump,
      inlinePublicKeyBytes: sig.publicKey.length,
      signatureBytes: sig.signature.length,
    });
    offset += slotBytes;
  }

  return {
    totalBytes: wireBytes.length,
    maxTxV2Bytes: MAX_TX_V2_SIZE,
    remainingUnder8KB: MAX_TX_V2_SIZE - wireBytes.length,
    messageBytes,
    signaturesBytes: wireBytes.length - messageBytes,
    txidHex: bytesToHex(txid),
    sections: {
      prefixBytes: 1,
      headerBytes: 3,
      configMaskBytes: 4,
      lifetimeSpecifierBytes: 32,
      countsBytes: 2,
      accountKeysBytes,
      configValuesBytes,
      instructionHeadersBytes,
      instructionBodiesBytes,
    },
    signatureSlots,
  };
}

export interface TxV2SignatureVerificationResult {
  readonly index: number;
  readonly address: string;
  readonly scheme: ActiveSignatureScheme;
  readonly valid: boolean;
  readonly reason?: string;
}

/**
 * Cryptographically verifies every typed signature in a TxV2 transaction against
 * its serialized V2 message bytes, PDA derivation (for ML-DSA-44), and FIPS 204
 * address-bound signing context.
 */
export function verifyTransactionV2Signatures(tx: TransactionV2): {
  readonly valid: boolean;
  readonly reason?: string;
  readonly results: readonly TxV2SignatureVerificationResult[];
} {
  const numRequired = tx.message.header.numRequiredSignatures;
  if (!Number.isInteger(numRequired) || numRequired < 1) {
    return {
      valid: false,
      reason: `V2 transaction must require at least 1 signature (got ${numRequired})`,
      results: [],
    };
  }
  if (tx.signatures.length === 0) {
    return {
      valid: false,
      reason: `V2 transaction must carry at least 1 signature (got 0, required ${numRequired})`,
      results: [],
    };
  }

  let msgBytes: Uint8Array;
  try {
    msgBytes = serializeMessageV2(tx.message);
  } catch (err) {
    return {
      valid: false,
      reason: err instanceof Error ? err.message : String(err),
      results: [],
    };
  }

  const results: TxV2SignatureVerificationResult[] = [];
  let allValid = tx.signatures.length === numRequired;
  let failureReason: string | undefined = allValid
    ? undefined
    : `Signature count (${tx.signatures.length}) does not match numRequiredSignatures (${numRequired})`;

  for (let i = 0; i < tx.signatures.length; i++) {
    const entry = tx.signatures[i]!;
    const signerAddressBytes = tx.message.accountKeys[i];
    if (!signerAddressBytes) {
      allValid = false;
      const reason = "Missing signer account key in message.accountKeys";
      failureReason ??= reason;
      results.push({
        index: i,
        address: "(missing)",
        scheme: entry.scheme,
        valid: false,
        reason,
      });
      continue;
    }
    const address = encodeBase58(signerAddressBytes);

    if (entry.scheme === SIGNATURE_SCHEME_ED25519) {
      let ok = false;
      try {
        ok = ed25519.verify(entry.signature, msgBytes, signerAddressBytes, { zip215: false });
      } catch {
        ok = false;
      }
      const reason = ok ? undefined : "Ed25519 signature verification failed";
      if (!ok) {
        allValid = false;
        failureReason ??= reason;
      }
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: ok,
        reason,
      });
    } else if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
      const addrCheck = verifyTypedSignerAddress(
        signerAddressBytes,
        SIGNATURE_SCHEME_ML_DSA_44,
        entry.publicKey,
        entry.bump
      );
      if (!addrCheck.valid) {
        allValid = false;
        failureReason ??= addrCheck.reason;
        results.push({
          index: i,
          address,
          scheme: entry.scheme,
          valid: false,
          reason: addrCheck.reason,
        });
        continue;
      }
      let ok = false;
      try {
        ok = mlDsa44Verify(entry.publicKey, msgBytes, entry.signature, signerAddressBytes);
      } catch {
        ok = false;
      }
      const reason = ok ? undefined : "FIPS 204 ML-DSA-44 signature verification failed";
      if (!ok) {
        allValid = false;
        failureReason ??= reason;
      }
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: ok,
        reason,
      });
    } else {
      allValid = false;
      const reason = `Unsupported signature scheme: ${String(entry.scheme)}`;
      failureReason ??= reason;
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: false,
        reason,
      });
    }
  }

  return allValid
    ? { valid: true, results }
    : { valid: false, reason: failureReason, results };
}
