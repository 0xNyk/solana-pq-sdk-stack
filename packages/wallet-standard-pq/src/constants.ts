/**
 * SIMD-0759 and SIMD-0742 protocol constants for Post-Quantum Solana transactions
 * and Wallet Standard PQ extensions.
 */

export const SIGNATURE_SCHEME_ED25519 = 0x00 as const;
export const SIGNATURE_SCHEME_ML_DSA_44 = 0x01 as const;
/** Reserved discriminant for FN-DSA-512 (Falcon-512) future activation. */
export const SIGNATURE_SCHEME_FN_DSA_512 = 0x02 as const;

export type SignatureScheme =
  | typeof SIGNATURE_SCHEME_ED25519
  | typeof SIGNATURE_SCHEME_ML_DSA_44
  | typeof SIGNATURE_SCHEME_FN_DSA_512;

export type ActiveSignatureScheme =
  | typeof SIGNATURE_SCHEME_ED25519
  | typeof SIGNATURE_SCHEME_ML_DSA_44;

export type SignatureSchemeName = "ed25519" | "ml-dsa-44" | "fn-dsa-512";

export const SCHEME_ID_TO_NAME: Record<SignatureScheme, SignatureSchemeName> = {
  [SIGNATURE_SCHEME_ED25519]: "ed25519",
  [SIGNATURE_SCHEME_ML_DSA_44]: "ml-dsa-44",
  [SIGNATURE_SCHEME_FN_DSA_512]: "fn-dsa-512",
};

export const SCHEME_NAME_TO_ID: Record<SignatureSchemeName, SignatureScheme> = {
  ed25519: SIGNATURE_SCHEME_ED25519,
  "ml-dsa-44": SIGNATURE_SCHEME_ML_DSA_44,
  "fn-dsa-512": SIGNATURE_SCHEME_FN_DSA_512,
};

export const ED25519_PUBLIC_KEY_BYTES = 32;
export const ED25519_SIGNATURE_BYTES = 64;
export const ED25519_TYPED_SLOT_BYTES = 1 + ED25519_SIGNATURE_BYTES; // 65 B

export const ML_DSA_44_PUBLIC_KEY_BYTES = 1312;
export const ML_DSA_44_SECRET_KEY_BYTES = 2560;
export const ML_DSA_44_SIGNATURE_BYTES = 2420;
export const ML_DSA_44_BUMP_BYTES = 1;
/** 1 B scheme + 1 B bump + 1312 B public key + 2420 B signature = 3734 B */
export const ML_DSA_44_TYPED_SLOT_BYTES =
  1 + ML_DSA_44_BUMP_BYTES + ML_DSA_44_PUBLIC_KEY_BYTES + ML_DSA_44_SIGNATURE_BYTES;

/** Reserved FN-DSA-512 (Falcon-512) reference sizes. */
export const FN_DSA_512_PUBLIC_KEY_BYTES = 897;
export const FN_DSA_512_SIGNATURE_BYTES = 666;
export const FN_DSA_512_TYPED_SLOT_BYTES =
  1 + 1 + FN_DSA_512_PUBLIC_KEY_BYTES + FN_DSA_512_SIGNATURE_BYTES; // 1565 B

export interface SchemeWireSpec {
  readonly schemeId: SignatureScheme;
  readonly name: SignatureSchemeName;
  readonly active: boolean;
  readonly publicKeyBytes: number;
  readonly inlinePublicKeyBytes: number;
  readonly inlineBumpBytes: number;
  readonly signatureBytes: number;
  readonly dataBytes: number;
  readonly prefixedSlotBytes: number;
}

export const SCHEME_WIRE_SPECS: Record<SignatureScheme, SchemeWireSpec> = {
  [SIGNATURE_SCHEME_ED25519]: {
    schemeId: SIGNATURE_SCHEME_ED25519,
    name: "ed25519",
    active: true,
    publicKeyBytes: ED25519_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: 0,
    inlineBumpBytes: 0,
    signatureBytes: ED25519_SIGNATURE_BYTES,
    dataBytes: ED25519_SIGNATURE_BYTES,
    prefixedSlotBytes: ED25519_TYPED_SLOT_BYTES,
  },
  [SIGNATURE_SCHEME_ML_DSA_44]: {
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    name: "ml-dsa-44",
    active: true,
    publicKeyBytes: ML_DSA_44_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: ML_DSA_44_PUBLIC_KEY_BYTES,
    inlineBumpBytes: ML_DSA_44_BUMP_BYTES,
    signatureBytes: ML_DSA_44_SIGNATURE_BYTES,
    dataBytes: ML_DSA_44_BUMP_BYTES + ML_DSA_44_PUBLIC_KEY_BYTES + ML_DSA_44_SIGNATURE_BYTES,
    prefixedSlotBytes: ML_DSA_44_TYPED_SLOT_BYTES,
  },
  [SIGNATURE_SCHEME_FN_DSA_512]: {
    schemeId: SIGNATURE_SCHEME_FN_DSA_512,
    name: "fn-dsa-512",
    active: false,
    publicKeyBytes: FN_DSA_512_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: FN_DSA_512_PUBLIC_KEY_BYTES,
    inlineBumpBytes: 1,
    signatureBytes: FN_DSA_512_SIGNATURE_BYTES,
    dataBytes: 1 + FN_DSA_512_PUBLIC_KEY_BYTES + FN_DSA_512_SIGNATURE_BYTES,
    prefixedSlotBytes: FN_DSA_512_TYPED_SLOT_BYTES,
  },
};

export const MESSAGE_VERSION_PREFIX = 0x80;
export const V1_MESSAGE_PREFIX = MESSAGE_VERSION_PREFIX | 1; // 0x81 (129)
export const V2_MESSAGE_PREFIX = MESSAGE_VERSION_PREFIX | 2; // 0x82 (130)

/** SIMD-0742 maximum V2 transaction size in bytes on Edgenet. */
export const MAX_TX_V2_SIZE = 8192;
/** Target Solana 3.0 mainnet V2 transaction size in bytes. */
export const SOLANA_3_0_MAX_TX_SIZE = 12288;
/** SIMD-0759 / Edgenet maximum required signatures per V2 transaction. */
export const MAX_TX_V2_SIGNATURES = 12;
/** SIMD-0759 / Edgenet maximum static account keys per V2 transaction. */
export const MAX_TX_V2_ACCOUNTS = 64;
/** SIMD-0759 / Edgenet maximum instructions per V2 transaction. */
export const MAX_TX_V2_INSTRUCTIONS = 64;
/** Required byte alignment for requested heap size config values. */
export const TX_V2_HEAP_SIZE_ALIGNMENT = 1024;

export const CONFIG_MASK_PRIORITY_FEE = 0b11;
export const CONFIG_MASK_COMPUTE_UNIT_LIMIT = 0b100;
export const CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE = 0b1000;
export const CONFIG_MASK_HEAP_SIZE = 0b10000;
export const CONFIG_MASK_KNOWN_BITS =
  CONFIG_MASK_PRIORITY_FEE |
  CONFIG_MASK_COMPUTE_UNIT_LIMIT |
  CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE |
  CONFIG_MASK_HEAP_SIZE;

export const TYPED_SIGNER_SEED = new TextEncoder().encode("typed-signer");
export const PDA_MARKER = new TextEncoder().encode("ProgramDerivedAddress");
export const SYSTEM_PROGRAM_ID_BYTES = new Uint8Array(32); // 11111111111111111111111111111111

export const SolanaSignTypedTransaction = "solana:signTypedTransaction" as const;
export const SolanaSignTypedMessage = "solana:signTypedMessage" as const;
export const SolanaSignIn = "solana:signIn" as const;
export const StandardConnect = "standard:connect" as const;
export const StandardDisconnect = "standard:disconnect" as const;
