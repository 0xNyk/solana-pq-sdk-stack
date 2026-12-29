import { ed25519 } from "@noble/curves/ed25519";
import { mlDsa44Keygen, mlDsa44Sign } from "./mldsa.js";
import {
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SolanaSignIn,
  SolanaSignTypedMessage,
  SolanaSignTypedTransaction,
  StandardConnect,
  StandardDisconnect,
  V2_MESSAGE_PREFIX,
  type ActiveSignatureScheme,
} from "./constants.js";
import { bytesEqual, deriveTypedSignerAddress, toAddressBytes } from "./pda.js";
import {
  assertTransactionV2Size,
  computeTransactionV2Id,
  deserializeMessageV2,
  deserializeTransactionV2,
  estimateTransactionV2Size,
  serializeMessageV2,
  serializeTransactionV2,
  serializeTypedSignature,
  type TypedSignatureEntry,
} from "./txv2.js";
import type {
  PqWalletAccount,
  PqWalletFeatures,
  PqWalletStandardWallet,
  SolanaChainId,
  SolanaSignInPQInput,
  SolanaSignInPQOutput,
  SolanaSignTypedMessageInput,
  SolanaSignTypedMessageOutput,
  SolanaSignTypedTransactionInput,
  SolanaSignTypedTransactionOutput,
  TypedSignatureEnvelope,
} from "./types.js";

export interface ReferenceKeypairRecord {
  readonly schemeId: ActiveSignatureScheme;
  readonly signatureType: "ed25519" | "ml-dsa-44";
  readonly publicKey: Uint8Array;
  readonly secretKey: Uint8Array;
  readonly addressBytes: Uint8Array;
  readonly address: string;
  readonly bump: number;
  readonly label?: string;
}

const DEFAULT_CHAINS: readonly SolanaChainId[] = [
  "solana:mainnet",
  "solana:devnet",
  "solana:edgenet",
  "solana:localnet",
];

const DEFAULT_FEATURES: readonly string[] = [
  StandardConnect,
  StandardDisconnect,
  SolanaSignTypedTransaction,
  SolanaSignTypedMessage,
  SolanaSignIn,
];

/**
 * Generates a real FIPS 204 ML-DSA-44 keypair and its SIMD-0759 off-curve System Program PDA.
 */
export function generateMlDsa44Keypair(seed?: Uint8Array, label?: string): ReferenceKeypairRecord {
  const { publicKey, secretKey } = mlDsa44Keygen(seed);
  const derived = deriveTypedSignerAddress(SIGNATURE_SCHEME_ML_DSA_44, publicKey);
  return {
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    signatureType: "ml-dsa-44",
    publicKey,
    secretKey,
    addressBytes: derived.addressBytes,
    address: derived.address,
    bump: derived.bump,
    label: label ?? "ML-DSA-44 PQ Account",
  };
}

/**
 * Generates a real Ed25519 keypair record.
 */
export function generateEd25519Keypair(seed?: Uint8Array, label?: string): ReferenceKeypairRecord {
  const secretKey = seed ? new Uint8Array(seed) : ed25519.utils.randomPrivateKey();
  const publicKey = ed25519.getPublicKey(secretKey);
  const derived = deriveTypedSignerAddress(SIGNATURE_SCHEME_ED25519, publicKey);
  return {
    schemeId: SIGNATURE_SCHEME_ED25519,
    signatureType: "ed25519",
    publicKey,
    secretKey,
    addressBytes: derived.addressBytes,
    address: derived.address,
    bump: 0,
    label: label ?? "Ed25519 Account",
  };
}

function formatDefaultSignInText(input: SolanaSignInPQInput, address: string): string {
  const domain = input.domain ?? "pq.vardek.xyz";
  const lines: string[] = [`${domain} wants you to sign in with your Solana account:`, address];
  if (input.statement) {
    lines.push("", input.statement);
  }
  const fields: string[] = [];
  if (input.uri) fields.push(`URI: ${input.uri}`);
  if (input.version) fields.push(`Version: ${input.version}`);
  if (input.chainId) fields.push(`Chain ID: ${input.chainId}`);
  if (input.nonce) fields.push(`Nonce: ${input.nonce}`);
  if (input.issuedAt) fields.push(`Issued At: ${input.issuedAt}`);
  if (input.expirationTime) fields.push(`Expiration Time: ${input.expirationTime}`);
  if (input.notBefore) fields.push(`Not Before: ${input.notBefore}`);
  if (input.requestId) fields.push(`Request ID: ${input.requestId}`);
  if (input.resources && input.resources.length > 0) {
    fields.push("Resources:");
    for (const r of input.resources) fields.push(`- ${r}`);
  }
  if (fields.length > 0) {
    lines.push("", ...fields);
  }
  return lines.join("\n");
}

/**
 * In-memory Reference PQ Wallet implementing the Wallet Standard PQ features
 * with real FIPS 204 ML-DSA-44 and Ed25519 signing.
 */
export class ReferencePqWallet implements PqWalletStandardWallet {
  readonly version = "1.0.0" as const;
  readonly name: string;
  readonly icon: string;
  readonly chains: readonly SolanaChainId[];
  readonly supportedSignatureSchemes = ["ed25519", "ml-dsa-44"] as const;
  readonly features: PqWalletFeatures;

  private readonly keypairs: Map<string, ReferenceKeypairRecord> = new Map();
  private connected = false;

  constructor(options: {
    name?: string;
    icon?: string;
    chains?: readonly SolanaChainId[];
    keypairs: readonly ReferenceKeypairRecord[];
  }) {
    this.name = options.name ?? "Reference PQ Wallet";
    this.icon =
      options.icon ??
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNiIgZmlsbD0iIzBmMTcyYSIvPjx0ZXh0IHg9IjUiIHk9IjIxIiBmaWxsPSIjMzhkOWE5IiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjE0Ij5QUTwvdGV4dD48L3N2Zz4=";
    this.chains = options.chains ?? DEFAULT_CHAINS;
    for (const kp of options.keypairs) {
      this.keypairs.set(kp.address, kp);
    }

    this.features = {
      [StandardConnect]: {
        version: "1.0.0",
        connect: async () => {
          this.connected = true;
          return { accounts: this.accounts };
        },
      },
      [StandardDisconnect]: {
        version: "1.0.0",
        disconnect: async () => {
          this.connected = false;
        },
      },
      [SolanaSignTypedTransaction]: {
        version: "1.0.0",
        supportedTransactionVersions: ["legacy", 0, 1, 2],
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signTypedTransaction: async (...inputs) => this.handleSignTypedTransactions(inputs),
      },
      [SolanaSignTypedMessage]: {
        version: "1.0.0",
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signTypedMessage: async (...inputs) => this.handleSignTypedMessages(inputs),
      },
      [SolanaSignIn]: {
        version: "1.1.0",
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signIn: async (...inputs) => this.handleSignIn(inputs),
      },
    };
  }

  static create(options?: {
    name?: string;
    includeEd25519?: boolean;
    mlDsa44Seed?: Uint8Array;
    ed25519Seed?: Uint8Array;
  }): ReferencePqWallet {
    const keypairs: ReferenceKeypairRecord[] = [generateMlDsa44Keypair(options?.mlDsa44Seed)];
    if (options?.includeEd25519 !== false) {
      keypairs.push(generateEd25519Keypair(options?.ed25519Seed));
    }
    return new ReferencePqWallet({ name: options?.name, keypairs });
  }

  get accounts(): readonly PqWalletAccount[] {
    if (!this.connected) return [];
    return Array.from(this.keypairs.values()).map((kp) => this.toWalletAccount(kp));
  }

  getKeypairRecord(address: string): ReferenceKeypairRecord | undefined {
    return this.keypairs.get(address);
  }

  addKeypair(record: ReferenceKeypairRecord): PqWalletAccount {
    this.keypairs.set(record.address, record);
    return this.toWalletAccount(record);
  }

  private toWalletAccount(kp: ReferenceKeypairRecord): PqWalletAccount {
    return {
      address: kp.address,
      publicKey: new Uint8Array(kp.publicKey),
      schemeId: kp.schemeId,
      signatureType: kp.signatureType,
      bump: kp.bump,
      chains: this.chains,
      features: DEFAULT_FEATURES,
      label: kp.label,
    };
  }

  private requireKeypair(address: string): ReferenceKeypairRecord {
    const kp = this.keypairs.get(address);
    if (!kp) {
      throw new Error(`Account ${address} is not managed by ${this.name}`);
    }
    return kp;
  }

  private signRaw(kp: ReferenceKeypairRecord, messageBytes: Uint8Array, context?: Uint8Array): TypedSignatureEnvelope {
    if (kp.schemeId === SIGNATURE_SCHEME_ED25519) {
      const signature = ed25519.sign(messageBytes, kp.secretKey);
      const entry: TypedSignatureEntry = {
        scheme: SIGNATURE_SCHEME_ED25519,
        bump: 0,
        publicKey: new Uint8Array(0),
        signature,
      };
      return {
        schemeId: SIGNATURE_SCHEME_ED25519,
        signatureType: "ed25519",
        bump: 0,
        publicKey: new Uint8Array(kp.publicKey),
        signature,
        wireBytes: serializeTypedSignature(entry),
      };
    }

    // SIMD-0759: FIPS 204 pure mode with signer address bytes as context
    const ctx = context ?? kp.addressBytes;
    const signature = mlDsa44Sign(kp.secretKey, messageBytes, ctx);
    const entry: TypedSignatureEntry = {
      scheme: SIGNATURE_SCHEME_ML_DSA_44,
      bump: kp.bump,
      publicKey: new Uint8Array(kp.publicKey),
      signature,
    };
    return {
      schemeId: SIGNATURE_SCHEME_ML_DSA_44,
      signatureType: "ml-dsa-44",
      bump: kp.bump,
      publicKey: new Uint8Array(kp.publicKey),
      signature,
      wireBytes: serializeTypedSignature(entry),
    };
  }

  private async handleSignTypedTransactions(
    inputs: readonly SolanaSignTypedTransactionInput[]
  ): Promise<readonly SolanaSignTypedTransactionOutput[]> {
    const prepared = inputs.map((input) => {
      const kp = this.requireKeypair(input.account.address);
      const raw = input.transaction;
      if (raw.length === 0 || raw[0] !== V2_MESSAGE_PREFIX) {
        throw new Error("solana:signTypedTransaction requires a SIMD-0759 V2 message or transaction (0x82 prefix)");
      }

      const { message, bytesRead } = deserializeMessageV2(raw, 0);
      const msgBytes = serializeMessageV2(message);
      const numReq = message.header.numRequiredSignatures;

      // Determine whether input was a raw unsigned V2 message or an existing V2 transaction
      let signatures: TypedSignatureEntry[];
      if (bytesRead === raw.length) {
        // Unsigned V2 message: initialize placeholders for any other signers if single-signer
        if (numReq !== 1) {
          throw new Error(
            `Unsigned V2 message requires ${numReq} signatures; pass a partial TxV2 payload for multi-signer co-signing`
          );
        }
        signatures = [];
      } else {
        const parsed = deserializeTransactionV2(raw);
        signatures = [...parsed.signatures];
      }

      const signerIndex = message.accountKeys
        .slice(0, numReq)
        .findIndex((k) => bytesEqual(k, kp.addressBytes));
      if (signerIndex === -1) {
        throw new Error(
          `Account ${kp.address} is not among the ${numReq} required signers of this V2 transaction`
        );
      }

      // An existing co-signing slot may be a placeholder for a different scheme.
      const schemes = signatures.map((slot) => slot.scheme);
      schemes[signerIndex] = kp.schemeId;
      assertTransactionV2Size(estimateTransactionV2Size(msgBytes, schemes));
      return { kp, msgBytes, message, signatures, signerIndex };
    });

    return prepared.map(({ kp, msgBytes, message, signatures, signerIndex }) => {
      const envelope = this.signRaw(kp, msgBytes);
      const entry: TypedSignatureEntry = {
        scheme: envelope.schemeId,
        bump: envelope.bump,
        publicKey:
          envelope.schemeId === SIGNATURE_SCHEME_ED25519
            ? new Uint8Array(0)
            : envelope.publicKey,
        signature: envelope.signature,
      };

      signatures[signerIndex] = entry;

      const signedTransaction = serializeTransactionV2({ message, signatures });
      const txid = computeTransactionV2Id(msgBytes);
      return { signedTransaction, signature: envelope, txid };
    });
  }

  private async handleSignTypedMessages(
    inputs: readonly SolanaSignTypedMessageInput[]
  ): Promise<readonly SolanaSignTypedMessageOutput[]> {
    return inputs.map((input) => {
      const kp = this.requireKeypair(input.account.address);
      const ctx = input.context ?? kp.addressBytes;
      const envelope = this.signRaw(kp, input.message, ctx);
      return {
        signedMessage: new Uint8Array(input.message),
        signature: envelope.signature,
        signatureType: envelope.signatureType,
        schemeId: envelope.schemeId,
        bump: envelope.bump,
        publicKey: envelope.publicKey,
        context: new Uint8Array(ctx),
      };
    });
  }

  private async handleSignIn(
    inputs: readonly SolanaSignInPQInput[]
  ): Promise<readonly SolanaSignInPQOutput[]> {
    this.connected = true;
    const effectiveInputs = inputs.length > 0 ? inputs : [{}];
    const allKeypairs = Array.from(this.keypairs.values());
    if (allKeypairs.length === 0) {
      throw new Error("Wallet has no accounts");
    }

    return effectiveInputs.map((input) => {
      const kp = input.address
        ? this.requireKeypair(input.address)
        : allKeypairs[0]!;
      const text = formatDefaultSignInText(input, kp.address);
      const signedMessage = new TextEncoder().encode(text);
      const ctx = toAddressBytes(kp.address);
      const envelope = this.signRaw(kp, signedMessage, ctx);
      return {
        account: this.toWalletAccount(kp),
        signedMessage,
        signature: envelope.signature,
        signatureType: envelope.signatureType,
        schemeId: envelope.schemeId,
        bump: envelope.bump,
        publicKey: envelope.publicKey,
      };
    });
  }
}

export interface PqWalletRegistry {
  register(wallet: PqWalletStandardWallet): () => void;
  getWallets(): readonly PqWalletStandardWallet[];
  on(event: "register" | "unregister", listener: (wallet: PqWalletStandardWallet) => void): () => void;
}

/**
 * Lightweight Wallet Standard registry for discovering PQ-capable wallets.
 */
export function createPqWalletRegistry(): PqWalletRegistry {
  const wallets = new Set<PqWalletStandardWallet>();
  const registerListeners = new Set<(w: PqWalletStandardWallet) => void>();
  const unregisterListeners = new Set<(w: PqWalletStandardWallet) => void>();

  return {
    register(wallet) {
      wallets.add(wallet);
      for (const fn of registerListeners) fn(wallet);
      return () => {
        if (wallets.delete(wallet)) {
          for (const fn of unregisterListeners) fn(wallet);
        }
      };
    },
    getWallets() {
      return Array.from(wallets);
    },
    on(event, listener) {
      const set = event === "register" ? registerListeners : unregisterListeners;
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
  };
}
