import { describe, expect, it, vi } from "vitest";
import {
  buildV2Transaction,
  Ed25519Signer,
  MlDsa44Signer,
  signV2Transaction,
} from "@solana/anchor-pq";
import {
  decodeBase58,
  deserializeTransactionV2,
  estimateTransactionV2Size,
  ReferencePqWallet,
  serializeTransactionV2,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SolanaSignTypedTransaction,
  StandardConnect,
  verifyTransactionV2Signatures,
} from "@solana/wallet-standard-pq";
import * as mldsa from "../../wallet-standard-pq/src/mldsa.js";

function build(addresses: Uint8Array[], dataBytes: number) {
  return buildV2Transaction({
    feePayer: addresses[0]!,
    lifetimeSpecifier: new Uint8Array(32).fill(7),
    instructions: [{
      programId: new Uint8Array(32).fill(66),
      keys: addresses.map((pubkey) => ({ pubkey, isSigner: true, isWritable: false })),
      data: new Uint8Array(dataBytes),
    }],
  });
}

describe("TxV2 size before signing", () => {
  // Fixed wire widths from SIMD-0759, independent of the estimator under test.
  it.each([
    [MlDsa44Signer, Ed25519Signer, 3734 + 65],
    [Ed25519Signer, MlDsa44Signer, 65 + 3734],
    [MlDsa44Signer, MlDsa44Signer, 3734 + 3734],
    [Ed25519Signer, Ed25519Signer, 65 + 65],
  ] as const)("checks the inclusive cap and preserves the offline override (%#)", async (A, B, slotBytes) => {
    const signers = [A.generate(), B.generate()];
    const addresses = signers.map((s) => s.addressBytes);
    const schemes = signers.map((s) => s.schemeId);
    const calls = signers.map((s) => vi.spyOn(s, "signV2Message"));
    const padding = 8192 - build(addresses, 0).serializedMessage.length - slotBytes;
    const atCap = build(addresses, padding);
    const overCap = build(addresses, padding + 1);
    const reversed = [...signers].reverse();

    await expect(signV2Transaction(overCap.message, reversed)).rejects.toThrow(/8193 B.*8192 B.*by 1 B/);
    for (const call of calls) expect(call).not.toHaveBeenCalled();

    const signed = await signV2Transaction(atCap.message, reversed);
    for (const call of calls) expect(call).toHaveBeenCalledTimes(1);
    expect(signed.wireBytes).toHaveLength(8192);
    expect(estimateTransactionV2Size(atCap.serializedMessage, schemes)).toBe(signed.wireBytes.length);
    expect(verifyTransactionV2Signatures(deserializeTransactionV2(signed.wireBytes)).valid).toBe(true);

    const offline = await signV2Transaction(overCap.message, reversed, { allowOversize: true });
    expect(offline.wireBytes).toHaveLength(8193);
    expect(estimateTransactionV2Size(overCap.serializedMessage, schemes)).toBe(offline.wireBytes.length);
  });

  it("rejects a signer that returns a different scheme than it advertised", async () => {
    const signer = MlDsa44Signer.generate();
    const built = build([signer.addressBytes], 0);
    const misconfigured = {
      ...signer,
      schemeId: SIGNATURE_SCHEME_ED25519,
      signV2Message: signer.signV2Message.bind(signer),
    };
    await expect(signV2Transaction(built.message, [misconfigured])).rejects.toThrow(/declared scheme/);
  });

  it("checks an unsigned single-signer wallet message before signing", async () => {
    const wallet = ReferencePqWallet.create();
    const { accounts } = await wallet.features[StandardConnect].connect();
    const account = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
    const addresses = [decodeBase58(account.address)];
    const padding = 8192 - build(addresses, 0).serializedMessage.length - 3734;
    const sign = wallet.features[SolanaSignTypedTransaction].signTypedTransaction;
    const input = { account, chain: "solana:edgenet" as const };
    const calls = vi.spyOn(mldsa, "mlDsa44Sign");
    try {
      await expect(sign({ ...input, transaction: build(addresses, padding + 1).serializedMessage }))
        .rejects.toThrow(/8193 B.*8192 B.*by 1 B/);
      expect(calls).not.toHaveBeenCalled();
      const [result] = await sign({ ...input, transaction: build(addresses, padding).serializedMessage });
      expect(calls).toHaveBeenCalledTimes(1);
      expect(result!.signedTransaction).toHaveLength(8192);
    } finally {
      calls.mockRestore();
    }
  });

  it("preflights a whole wallet batch using the replacement signer's slot width", async () => {
    const wallet = ReferencePqWallet.create();
    const { accounts } = await wallet.features[StandardConnect].connect();
    const account = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
    const cosigner = Ed25519Signer.generate();
    const addresses = [cosigner.addressBytes, decodeBase58(account.address)];
    const padding = 8192 - build(addresses, 0).serializedMessage.length - 65 - 3734;
    const placeholder = {
      scheme: SIGNATURE_SCHEME_ED25519, bump: 0, publicKey: new Uint8Array(), signature: new Uint8Array(64),
    };
    async function partial(dataBytes: number) {
      const built = build(addresses, dataBytes);
      const existing = await cosigner.signV2Message(built.serializedMessage);
      return serializeTransactionV2({ message: built.message, signatures: [existing, placeholder] });
    }
    const input = { account, chain: "solana:edgenet" as const, transaction: await partial(padding) };
    const tooLarge = { ...input, transaction: await partial(padding + 1) };
    const sign = wallet.features[SolanaSignTypedTransaction].signTypedTransaction;
    const calls = vi.spyOn(mldsa, "mlDsa44Sign");
    try {
      await expect(sign(input, tooLarge)).rejects.toThrow(/8193 B.*8192 B.*by 1 B/);
      expect(calls).not.toHaveBeenCalled();
      const [result] = await sign(input);
      expect(calls).toHaveBeenCalledTimes(1);
      expect(result!.signedTransaction).toHaveLength(8192);
      expect(verifyTransactionV2Signatures(deserializeTransactionV2(result!.signedTransaction)).valid).toBe(true);
    } finally {
      calls.mockRestore();
    }
  });
});
