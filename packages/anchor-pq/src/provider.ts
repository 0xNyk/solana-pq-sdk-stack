import {
  SIGNATURE_SCHEME_ML_DSA_44,
  type TransactionConfigV2,
} from "@solana/wallet-standard-pq";
import {
  getAssociatedTokenAddressPQ,
  type AssociatedTokenAddressPQResult,
  type GetAssociatedTokenAddressPQOptions,
} from "./ata.js";
import {
  buildV2Transaction,
  sendV2,
  signV2Transaction,
  simulateV2,
  type AnchorInstructionInput,
  type BuiltV2Transaction,
  type PqTransactionSigner,
  type RpcV2Transport,
  type SendV2Options,
  type SignedV2Transaction,
  type SimulateV2Result,
} from "./utils/v2.js";

export interface AnchorPqProviderOptions {
  readonly transport: RpcV2Transport;
  readonly wallet: PqTransactionSigner;
  readonly defaultConfig?: TransactionConfigV2;
  readonly defaultSendOptions?: SendV2Options;
}

/**
 * Drop-in Anchor TS provider wrapper supporting SIMD-0759 TxV2 transactions,
 * ML-DSA-44 off-curve signers, and off-curve-safe ATA derivation.
 */
export class AnchorPqProvider {
  readonly transport: RpcV2Transport;
  readonly wallet: PqTransactionSigner;
  readonly defaultConfig?: TransactionConfigV2;
  readonly defaultSendOptions?: SendV2Options;

  constructor(options: AnchorPqProviderOptions) {
    this.transport = options.transport;
    this.wallet = options.wallet;
    this.defaultConfig = options.defaultConfig;
    this.defaultSendOptions = options.defaultSendOptions;
  }

  get address(): string {
    return this.wallet.address;
  }

  get addressBytes(): Uint8Array {
    return this.wallet.addressBytes;
  }

  async buildV2(
    instructions: readonly AnchorInstructionInput[],
    options?: { lifetimeSpecifier?: string | Uint8Array; config?: TransactionConfigV2 }
  ): Promise<BuiltV2Transaction> {
    const lifetimeSpecifier =
      options?.lifetimeSpecifier ?? (await this.transport.getLatestBlockhash()).blockhash;
    return buildV2Transaction({
      feePayer: this.wallet.addressBytes,
      instructions,
      lifetimeSpecifier,
      config: options?.config ?? this.defaultConfig,
    });
  }

  async signV2(
    instructions: readonly AnchorInstructionInput[],
    extraSigners: readonly PqTransactionSigner[] = [],
    options?: { lifetimeSpecifier?: string | Uint8Array; config?: TransactionConfigV2 }
  ): Promise<SignedV2Transaction> {
    const built = await this.buildV2(instructions, options);
    return signV2Transaction(built.message, [this.wallet, ...extraSigners]);
  }

  async sendV2(
    instructions: readonly AnchorInstructionInput[],
    extraSigners: readonly PqTransactionSigner[] = [],
    options?: SendV2Options & { lifetimeSpecifier?: string | Uint8Array; config?: TransactionConfigV2 }
  ): Promise<{ signatureOrTxid: string; txidHex: string; wireBytes: Uint8Array }> {
    const built = await this.buildV2(instructions, options);
    return sendV2(
      this.transport,
      built.message,
      [this.wallet, ...extraSigners],
      { ...this.defaultSendOptions, ...options }
    );
  }

  async simulateV2(
    instructions: readonly AnchorInstructionInput[],
    extraSigners: readonly PqTransactionSigner[] = [],
    options?: SendV2Options & { lifetimeSpecifier?: string | Uint8Array; config?: TransactionConfigV2 }
  ): Promise<{ simulation: SimulateV2Result; txidHex: string; wireBytes: Uint8Array }> {
    const built = await this.buildV2(instructions, options);
    return simulateV2(
      this.transport,
      built.message,
      [this.wallet, ...extraSigners],
      { ...this.defaultSendOptions, ...options }
    );
  }

  getAssociatedTokenAddress(
    mint: string | Uint8Array,
    owner?: string | Uint8Array,
    options?: GetAssociatedTokenAddressPQOptions
  ): AssociatedTokenAddressPQResult {
    const effectiveOwner = owner ?? this.wallet.addressBytes;
    const isWalletOwner = owner === undefined;
    const pqSigner =
      options?.pqSigner ??
      (isWalletOwner && this.wallet.schemeId === SIGNATURE_SCHEME_ML_DSA_44
        ? {
            schemeId: SIGNATURE_SCHEME_ML_DSA_44,
            publicKey: this.wallet.publicKey,
            bump: this.wallet.bump,
          }
        : undefined);
    return getAssociatedTokenAddressPQ(mint, effectiveOwner, {
      ...options,
      pqSigner,
    });
  }
}
