import type {
  ActiveSignatureScheme,
  SignatureScheme,
  SignatureSchemeName,
  SolanaSignIn,
  SolanaSignTypedMessage,
  SolanaSignTypedTransaction,
  StandardConnect,
  StandardDisconnect,
} from "./constants.js";

/**
 * Extended Solana transaction version union adding TxV2 (SIMD-0759).
 */
export type SolanaTransactionVersion = "legacy" | 0 | 1 | 2;

export type SolanaChainId =
  | "solana:mainnet"
  | "solana:devnet"
  | "solana:testnet"
  | "solana:edgenet"
  | "solana:localnet";

/**
 * Typed signature envelope carried in Wallet Standard PQ outputs and TxV2 wire slots.
 */
export interface TypedSignatureEnvelope {
  readonly schemeId: ActiveSignatureScheme;
  readonly signatureType: "ed25519" | "ml-dsa-44";
  /** Canonical PDA bump for ML-DSA-44, or 0 for Ed25519. */
  readonly bump: number;
  /** 32 B for Ed25519, 1312 B for ML-DSA-44. */
  readonly publicKey: Uint8Array;
  /** 64 B for Ed25519, 2420 B for ML-DSA-44. */
  readonly signature: Uint8Array;
  /** Complete scheme-prefixed TxV2 wire slot (65 B for Ed25519, 3734 B for ML-DSA-44). */
  readonly wireBytes: Uint8Array;
}

/**
 * Wallet Standard account extended with PQ scheme metadata and off-curve PDA bump.
 */
export interface PqWalletAccount {
  /** Base58 32-byte Solana address (Ed25519 pubkey or off-curve System Program PDA). */
  readonly address: string;
  /** Raw public key bytes (32 B for Ed25519, 1312 B for ML-DSA-44). */
  readonly publicKey: Uint8Array;
  readonly schemeId: ActiveSignatureScheme;
  readonly signatureType: "ed25519" | "ml-dsa-44";
  /** Canonical off-curve PDA bump for ML-DSA-44, or 0 for Ed25519. */
  readonly bump: number;
  readonly chains: readonly SolanaChainId[];
  readonly features: readonly string[];
  readonly label?: string;
}

export interface SolanaSignTypedTransactionInput {
  /** Serialized TxV2 wire transaction OR serialized V2 message bytes (starting with 0x82). */
  readonly transaction: Uint8Array;
  readonly account: PqWalletAccount;
  readonly chain?: SolanaChainId;
}

export interface SolanaSignTypedTransactionOutput {
  /** Signed TxV2 wire transaction bytes (message followed by typed signatures). */
  readonly signedTransaction: Uint8Array;
  /** Typed signature produced by the requested account. */
  readonly signature: TypedSignatureEnvelope;
  /** BLAKE3 transaction ID (32 bytes, SIMD-0763). */
  readonly txid: Uint8Array;
}

export interface SolanaSignTypedTransactionFeature {
  readonly [SolanaSignTypedTransaction]: {
    readonly version: "1.0.0";
    readonly supportedTransactionVersions: readonly SolanaTransactionVersion[];
    readonly supportedSignatureSchemes: readonly SignatureScheme[];
    signTypedTransaction(
      ...inputs: readonly SolanaSignTypedTransactionInput[]
    ): Promise<readonly SolanaSignTypedTransactionOutput[]>;
  };
}

export interface SolanaSignTypedMessageInput {
  readonly message: Uint8Array;
  readonly account: PqWalletAccount;
  /**
   * Optional explicit FIPS 204 signing context.
   * Defaults to the 32-byte signer address per SIMD-0759.
   */
  readonly context?: Uint8Array;
}

export interface SolanaSignTypedMessageOutput {
  readonly signedMessage: Uint8Array;
  readonly signature: Uint8Array;
  readonly signatureType: "ed25519" | "ml-dsa-44";
  readonly schemeId: ActiveSignatureScheme;
  readonly bump: number;
  readonly publicKey: Uint8Array;
  readonly context: Uint8Array;
}

export interface SolanaSignTypedMessageFeature {
  readonly [SolanaSignTypedMessage]: {
    readonly version: "1.0.0";
    readonly supportedSignatureSchemes: readonly SignatureScheme[];
    signTypedMessage(
      ...inputs: readonly SolanaSignTypedMessageInput[]
    ): Promise<readonly SolanaSignTypedMessageOutput[]>;
  };
}

export interface SolanaSignInPQInput {
  readonly domain?: string;
  readonly address?: string;
  readonly statement?: string;
  readonly uri?: string;
  readonly version?: string;
  readonly chainId?: string;
  readonly nonce?: string;
  readonly issuedAt?: string;
  readonly expirationTime?: string;
  readonly notBefore?: string;
  readonly requestId?: string;
  readonly resources?: readonly string[];
}

export interface SolanaSignInPQOutput {
  readonly account: PqWalletAccount;
  readonly signedMessage: Uint8Array;
  readonly signature: Uint8Array;
  readonly signatureType: "ed25519" | "ml-dsa-44";
  readonly schemeId: ActiveSignatureScheme;
  readonly bump: number;
  readonly publicKey: Uint8Array;
}

export interface SolanaSignInPQFeature {
  readonly [SolanaSignIn]: {
    readonly version: "1.1.0";
    readonly supportedSignatureSchemes: readonly SignatureScheme[];
    signIn(
      ...inputs: readonly SolanaSignInPQInput[]
    ): Promise<readonly SolanaSignInPQOutput[]>;
  };
}

export interface StandardConnectFeature {
  readonly [StandardConnect]: {
    readonly version: "1.0.0";
    connect(input?: { silent?: boolean }): Promise<{ readonly accounts: readonly PqWalletAccount[] }>;
  };
}

export interface StandardDisconnectFeature {
  readonly [StandardDisconnect]: {
    readonly version: "1.0.0";
    disconnect(): Promise<void>;
  };
}

export type PqWalletFeatures = StandardConnectFeature &
  StandardDisconnectFeature &
  SolanaSignTypedTransactionFeature &
  SolanaSignTypedMessageFeature &
  SolanaSignInPQFeature;

export interface PqWalletStandardWallet {
  readonly version: "1.0.0";
  readonly name: string;
  readonly icon: string;
  readonly chains: readonly SolanaChainId[];
  readonly accounts: readonly PqWalletAccount[];
  readonly features: PqWalletFeatures;
  readonly supportedSignatureSchemes: readonly SignatureSchemeName[];
}
