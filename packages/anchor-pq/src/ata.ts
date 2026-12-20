import {
  SIGNATURE_SCHEME_ML_DSA_44,
  decodeBase58,
  encodeBase58,
  findProgramAddress,
  isOnEd25519Curve,
  toAddressBytes,
  verifyTypedSignerAddress,
} from "@solana/wallet-standard-pq";

export const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
export const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
export const ASSOCIATED_TOKEN_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";

export class TokenOwnerOffCurveError extends Error {
  constructor(ownerAddress: string) {
    super(
      `TokenOwnerOffCurveError: owner ${ownerAddress} is off the Ed25519 curve (set allowOwnerOffCurve = true for ML-DSA-44 PQ signers)`
    );
    this.name = "TokenOwnerOffCurveError";
  }
}

export interface GetAssociatedTokenAddressPQOptions {
  /**
   * Defaults to true so 100% of SIMD-0759 ML-DSA-44 off-curve signers work
   * without throwing TokenOwnerOffCurveError.
   */
  readonly allowOwnerOffCurve?: boolean;
  readonly tokenProgramId?: string | Uint8Array;
  readonly associatedTokenProgramId?: string | Uint8Array;
  /**
   * Optional PQ signer proof. When provided, verifies that owner matches the
   * SIMD-0759 System Program PDA derived from (0x01, publicKey, bump).
   */
  readonly pqSigner?: {
    readonly schemeId: typeof SIGNATURE_SCHEME_ML_DSA_44;
    readonly publicKey: Uint8Array;
    readonly bump: number;
  };
}

export interface AssociatedTokenAddressPQResult {
  readonly address: string;
  readonly addressBytes: Uint8Array;
  readonly bump: number;
  readonly ownerIsOffCurve: boolean;
  readonly tokenProgramId: string;
}

/**
 * Derives an Associated Token Account (ATA) PDA for a mint and owner,
 * defaulting allowOwnerOffCurve = true for SIMD-0759 ML-DSA-44 signers.
 */
export function getAssociatedTokenAddressPQ(
  mint: string | Uint8Array,
  owner: string | Uint8Array,
  options?: GetAssociatedTokenAddressPQOptions
): AssociatedTokenAddressPQResult {
  const allowOwnerOffCurve = options?.allowOwnerOffCurve ?? true;
  const mintBytes = toAddressBytes(mint);
  const ownerBytes = toAddressBytes(owner);
  const ownerAddress = encodeBase58(ownerBytes);
  const tokenProgramBytes = options?.tokenProgramId
    ? toAddressBytes(options.tokenProgramId)
    : decodeBase58(TOKEN_PROGRAM_ID);
  const ataProgramBytes = options?.associatedTokenProgramId
    ? toAddressBytes(options.associatedTokenProgramId)
    : decodeBase58(ASSOCIATED_TOKEN_PROGRAM_ID);

  const ownerIsOffCurve = !isOnEd25519Curve(ownerBytes);
  if (!allowOwnerOffCurve && ownerIsOffCurve) {
    throw new TokenOwnerOffCurveError(ownerAddress);
  }

  if (options?.pqSigner) {
    const check = verifyTypedSignerAddress(
      ownerBytes,
      options.pqSigner.schemeId,
      options.pqSigner.publicKey,
      options.pqSigner.bump
    );
    if (!check.valid) {
      throw new Error(`Invalid ML-DSA-44 owner PDA: ${check.reason}`);
    }
  }

  const [addressBytes, bump] = findProgramAddress(
    [ownerBytes, tokenProgramBytes, mintBytes],
    ataProgramBytes
  );

  return {
    address: encodeBase58(addressBytes),
    addressBytes,
    bump,
    ownerIsOffCurve,
    tokenProgramId: encodeBase58(tokenProgramBytes),
  };
}
