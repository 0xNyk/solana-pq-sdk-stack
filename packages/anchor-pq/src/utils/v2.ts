import { ed25519 } from "@noble/curves/ed25519";
import {
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  assertTransactionV2Size,
  bytesEqual,
  bytesToHex,
  computeTransactionV2Id,
  encodeBase58,
  estimateTransactionV2Size,
  generateEd25519Keypair,
  generateMlDsa44Keypair,
  mlDsa44Sign,
  serializeMessageV2,
  serializeTransactionV2,
  toAddressBytes,
  type ActiveSignatureScheme,
  type CompiledInstructionV2,
  type MessageV2,
  type ReferenceKeypairRecord,
  type TransactionConfigV2,
  type TransactionV2,
  type TypedSignatureEntry,
} from "@solana/wallet-standard-pq";

export interface AnchorAccountMetaInput {
  readonly pubkey: string | Uint8Array;
  readonly isSigner: boolean;
  readonly isWritable: boolean;
}

export interface AnchorInstructionInput {
  readonly programId: string | Uint8Array;
  readonly keys: readonly AnchorAccountMetaInput[];
  readonly data: Uint8Array;
}

export interface BuildV2TransactionParams {
  readonly feePayer: string | Uint8Array;
  readonly instructions: readonly AnchorInstructionInput[];
  readonly lifetimeSpecifier: string | Uint8Array;
  readonly config?: TransactionConfigV2;
}

export interface BuiltV2Transaction {
  readonly version: 2;
  readonly message: MessageV2;
  readonly serializedMessage: Uint8Array;
  readonly txid: Uint8Array;
  readonly txidHex: string;
}

/**
 * Compiles Anchor-style instructions into a canonical SIMD-0759 MessageV2
 * without touching legacy @solana/web3.js 64-byte signature arrays.
 */
export function buildV2Transaction(params: BuildV2TransactionParams): BuiltV2Transaction {
  const feePayerBytes = toAddressBytes(params.feePayer);
  const feePayerStr = encodeBase58(feePayerBytes);
  const lifetimeBytes = toAddressBytes(params.lifetimeSpecifier);

  interface MetaAgg {
    address: string;
    bytes: Uint8Array;
    isSigner: boolean;
    isWritable: boolean;
  }

  const map = new Map<string, MetaAgg>();
  map.set(feePayerStr, {
    address: feePayerStr,
    bytes: feePayerBytes,
    isSigner: true,
    isWritable: true,
  });

  const upsert = (pubkey: string | Uint8Array, isSigner: boolean, isWritable: boolean) => {
    const bytes = toAddressBytes(pubkey);
    const addr = encodeBase58(bytes);
    const existing = map.get(addr);
    if (existing) {
      existing.isSigner = existing.isSigner || isSigner;
      existing.isWritable = existing.isWritable || isWritable;
    } else {
      map.set(addr, { address: addr, bytes, isSigner, isWritable });
    }
  };

  for (const ix of params.instructions) {
    for (const meta of ix.keys) {
      upsert(meta.pubkey, meta.isSigner, meta.isWritable);
    }
    upsert(ix.programId, false, false);
  }

  const feePayerMeta = map.get(feePayerStr)!;
  const others = Array.from(map.values()).filter((m) => m.address !== feePayerStr);

  const writableSigners = [feePayerMeta, ...others.filter((m) => m.isSigner && m.isWritable)];
  const readonlySigners = others.filter((m) => m.isSigner && !m.isWritable);
  const writableNonSigners = others.filter((m) => !m.isSigner && m.isWritable);
  const readonlyNonSigners = others.filter((m) => !m.isSigner && !m.isWritable);

  const ordered = [
    ...writableSigners,
    ...readonlySigners,
    ...writableNonSigners,
    ...readonlyNonSigners,
  ];

  const indexByAddr = new Map<string, number>();
  ordered.forEach((m, idx) => indexByAddr.set(m.address, idx));

  const compiledInstructions: CompiledInstructionV2[] = params.instructions.map((ix) => {
    const programAddr = encodeBase58(toAddressBytes(ix.programId));
    const programIdIndex = indexByAddr.get(programAddr);
    if (programIdIndex === undefined) {
      throw new Error(`Program ID ${programAddr} missing from compiled account keys`);
    }
    const accountKeyIndexes = new Uint8Array(
      ix.keys.map((k) => {
        const addr = encodeBase58(toAddressBytes(k.pubkey));
        const idx = indexByAddr.get(addr);
        if (idx === undefined) throw new Error(`Account ${addr} missing from compiled account keys`);
        return idx;
      })
    );
    return {
      programIdIndex,
      accountKeyIndexes,
      data: ix.data,
    };
  });

  const message: MessageV2 = {
    header: {
      numRequiredSignatures: writableSigners.length + readonlySigners.length,
      numReadonlySignedAccounts: readonlySigners.length,
      numReadonlyUnsignedAccounts: readonlyNonSigners.length,
    },
    config: params.config ?? {},
    lifetimeSpecifier: lifetimeBytes,
    accountKeys: ordered.map((m) => m.bytes),
    instructions: compiledInstructions,
  };

  const serializedMessage = serializeMessageV2(message);
  const txid = computeTransactionV2Id(serializedMessage);

  return {
    version: 2,
    message,
    serializedMessage,
    txid,
    txidHex: bytesToHex(txid),
  };
}

export interface PqTransactionSigner {
  readonly schemeId: ActiveSignatureScheme;
  readonly address: string;
  readonly addressBytes: Uint8Array;
  readonly publicKey: Uint8Array;
  readonly bump: number;
  signV2Message(serializedMessageV2: Uint8Array): Promise<TypedSignatureEntry>;
}

export class MlDsa44Signer implements PqTransactionSigner {
  readonly schemeId = SIGNATURE_SCHEME_ML_DSA_44;
  readonly address: string;
  readonly addressBytes: Uint8Array;
  readonly publicKey: Uint8Array;
  readonly bump: number;
  private readonly secretKey: Uint8Array;

  constructor(record: ReferenceKeypairRecord) {
    if (record.schemeId !== SIGNATURE_SCHEME_ML_DSA_44) {
      throw new Error("MlDsa44Signer requires an ML-DSA-44 keypair record");
    }
    this.address = record.address;
    this.addressBytes = record.addressBytes;
    this.publicKey = record.publicKey;
    this.bump = record.bump;
    this.secretKey = record.secretKey;
  }

  static generate(seed?: Uint8Array): MlDsa44Signer {
    return new MlDsa44Signer(generateMlDsa44Keypair(seed));
  }

  async signV2Message(serializedMessageV2: Uint8Array): Promise<TypedSignatureEntry> {
    const signature = mlDsa44Sign(this.secretKey, serializedMessageV2, this.addressBytes);
    return {
      scheme: SIGNATURE_SCHEME_ML_DSA_44,
      bump: this.bump,
      publicKey: new Uint8Array(this.publicKey),
      signature,
    };
  }
}

export class Ed25519Signer implements PqTransactionSigner {
  readonly schemeId = SIGNATURE_SCHEME_ED25519;
  readonly address: string;
  readonly addressBytes: Uint8Array;
  readonly publicKey: Uint8Array;
  readonly bump = 0;
  private readonly secretKey: Uint8Array;

  constructor(record: ReferenceKeypairRecord) {
    if (record.schemeId !== SIGNATURE_SCHEME_ED25519) {
      throw new Error("Ed25519Signer requires an Ed25519 keypair record");
    }
    this.address = record.address;
    this.addressBytes = record.addressBytes;
    this.publicKey = record.publicKey;
    this.secretKey = record.secretKey;
  }

  static generate(seed?: Uint8Array): Ed25519Signer {
    return new Ed25519Signer(generateEd25519Keypair(seed));
  }

  async signV2Message(serializedMessageV2: Uint8Array): Promise<TypedSignatureEntry> {
    const signature = ed25519.sign(serializedMessageV2, this.secretKey);
    return {
      scheme: SIGNATURE_SCHEME_ED25519,
      bump: 0,
      publicKey: new Uint8Array(0),
      signature,
    };
  }
}

export interface SignedV2Transaction {
  readonly version: 2;
  readonly transaction: TransactionV2;
  readonly wireBytes: Uint8Array;
  readonly txid: Uint8Array;
  readonly txidHex: string;
}

/**
 * Signs a SIMD-0759 MessageV2 directly into TxV2 wire bytes with any combination
 * of ML-DSA-44 and Ed25519 signers (in any order).
 */
export async function signV2Transaction(
  message: MessageV2,
  signers: readonly PqTransactionSigner[],
  options?: { allowOversize?: boolean }
): Promise<SignedV2Transaction> {
  const numReq = message.header.numRequiredSignatures;
  const requiredKeys = message.accountKeys.slice(0, numReq);

  if (signers.length < numReq) {
    throw new Error(`Not enough signers: required ${numReq}, provided ${signers.length}`);
  }
  if (signers.length > numReq) {
    throw new Error(`Too many signers: required ${numReq}, provided ${signers.length}`);
  }

  const serializedMessage = serializeMessageV2(message);
  const orderedSigners = requiredKeys.map((reqKey) => {
    const signer = signers.find((s) => bytesEqual(s.addressBytes, reqKey));
    if (!signer) {
      throw new Error(`Missing required signer for account ${encodeBase58(reqKey)}`);
    }
    return signer;
  });
  if (!options?.allowOversize) {
    const schemes = orderedSigners.map((signer) => signer.schemeId);
    assertTransactionV2Size(estimateTransactionV2Size(serializedMessage, schemes));
  }

  const orderedSignatures: TypedSignatureEntry[] = [];
  for (const signer of orderedSigners) {
    const entry = await signer.signV2Message(serializedMessage);
    if (entry.scheme !== signer.schemeId) {
      throw new Error(`Signature scheme for ${signer.address} differs from its declared scheme`);
    }
    orderedSignatures.push(entry);
  }

  const transaction: TransactionV2 = {
    message,
    signatures: orderedSignatures,
  };
  const wireBytes = serializeTransactionV2(transaction, options);
  const txid = computeTransactionV2Id(serializedMessage);

  return {
    version: 2,
    transaction,
    wireBytes,
    txid,
    txidHex: bytesToHex(txid),
  };
}

export interface SendV2Options {
  readonly skipPreflight?: boolean;
  readonly preflightCommitment?: "processed" | "confirmed" | "finalized";
  readonly maxRetries?: number;
}

export interface SimulateV2Result {
  readonly err: unknown | null;
  readonly logs: readonly string[] | null;
  readonly unitsConsumed?: number;
  readonly returnData?: {
    readonly programId: string;
    readonly data: readonly [string, "base64"];
  } | null;
}

export interface RpcV2Transport {
  getLatestBlockhash(): Promise<{ blockhash: string; lastValidBlockHeight: number }>;
  sendTransactionV2(wireBytes: Uint8Array, options?: SendV2Options): Promise<string>;
  simulateTransactionV2(wireBytes: Uint8Array, options?: SendV2Options): Promise<SimulateV2Result>;
}

function uint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

/**
 * JSON-RPC 2.0 transport sending raw base64 TxV2 wire payloads directly to
 * Agave v5.0 / Edgenet nodes with maxSupportedTransactionVersion: 2.
 */
export function createJsonRpcV2Transport(endpoint: string): RpcV2Transport {
  let reqId = 1;
  async function rpc<T>(method: string, params: unknown[]): Promise<T> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: reqId++, method, params }),
    });
    if (!res.ok) {
      throw new Error(`RPC HTTP error ${res.status}: ${res.statusText}`);
    }
    const json = (await res.json()) as { result?: T; error?: { code: number; message: string } };
    if (json.error) {
      throw new Error(`RPC error ${json.error.code}: ${json.error.message}`);
    }
    return json.result as T;
  }

  return {
    async getLatestBlockhash() {
      const res = await rpc<{ value: { blockhash: string; lastValidBlockHeight: number } }>(
        "getLatestBlockhash",
        [{ commitment: "confirmed" }]
      );
      return res.value;
    },
    async sendTransactionV2(wireBytes, options) {
      const b64 = uint8ToBase64(wireBytes);
      return rpc<string>("sendTransaction", [
        b64,
        {
          encoding: "base64",
          skipPreflight: options?.skipPreflight ?? false,
          preflightCommitment: options?.preflightCommitment ?? "confirmed",
          maxRetries: options?.maxRetries,
        },
      ]);
    },
    async simulateTransactionV2(wireBytes, options) {
      const b64 = uint8ToBase64(wireBytes);
      const res = await rpc<{ value: SimulateV2Result }>("simulateTransaction", [
        b64,
        {
          encoding: "base64",
          commitment: options?.preflightCommitment ?? "confirmed",
          sigVerify: true,
        },
      ]);
      return res.value;
    },
  };
}

export async function sendV2(
  transport: RpcV2Transport,
  message: MessageV2,
  signers: readonly PqTransactionSigner[],
  options?: SendV2Options
): Promise<{ signatureOrTxid: string; txidHex: string; wireBytes: Uint8Array }> {
  const signed = await signV2Transaction(message, signers);
  const signatureOrTxid = await transport.sendTransactionV2(signed.wireBytes, options);
  return {
    signatureOrTxid,
    txidHex: signed.txidHex,
    wireBytes: signed.wireBytes,
  };
}

export async function simulateV2(
  transport: RpcV2Transport,
  message: MessageV2,
  signers: readonly PqTransactionSigner[],
  options?: SendV2Options
): Promise<{ simulation: SimulateV2Result; txidHex: string; wireBytes: Uint8Array }> {
  const signed = await signV2Transaction(message, signers);
  const simulation = await transport.simulateTransactionV2(signed.wireBytes, options);
  return {
    simulation,
    txidHex: signed.txidHex,
    wireBytes: signed.wireBytes,
  };
}
