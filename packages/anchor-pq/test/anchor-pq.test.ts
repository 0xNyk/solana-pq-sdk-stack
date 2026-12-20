import { describe, expect, it, vi } from "vitest";
import {
  ML_DSA_44_TYPED_SLOT_BYTES,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  V2_MESSAGE_PREFIX,
  deserializeTransactionV2,
  encodeBase58,
  generateMlDsa44Keypair,
  inspectTransactionV2Bytes,
  verifyTransactionV2Signatures,
} from "@solana/wallet-standard-pq";
import {
  AnchorPqProvider,
  Ed25519Signer,
  MlDsa44Signer,
  TOKEN_2022_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  TokenOwnerOffCurveError,
  buildV2Transaction,
  createJsonRpcV2Transport,
  getAssociatedTokenAddressPQ,
  signV2Transaction,
  type RpcV2Transport,
} from "@solana/anchor-pq";

const USDC_MAINNET_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

describe("@solana/anchor-pq", () => {
  it("derives ATAs for 100/100 ML-DSA-44 off-curve signers without crashing", () => {
    // Use 100 distinct off-curve PDA owners (10 real ML-DSA-44 keypairs + 90 derived seeds)
    let offCurveCount = 0;
    for (let i = 0; i < 100; i++) {
      const seed = new Uint8Array(32);
      seed[0] = i;
      seed[31] = 0xa5;
      const kp = generateMlDsa44Keypair(seed);
      const ata = getAssociatedTokenAddressPQ(USDC_MAINNET_MINT, kp.address, {
        pqSigner: {
          schemeId: SIGNATURE_SCHEME_ML_DSA_44,
          publicKey: kp.publicKey,
          bump: kp.bump,
        },
      });
      expect(ata.ownerIsOffCurve).toBe(true);
      expect(ata.addressBytes.length).toBe(32);
      expect(ata.tokenProgramId).toBe(TOKEN_PROGRAM_ID);
      offCurveCount++;
    }
    expect(offCurveCount).toBe(100);
  });

  it("demonstrates legacy TokenOwnerOffCurveError when allowOwnerOffCurve is false", () => {
    const signer = MlDsa44Signer.generate(new Uint8Array(32).fill(5));
    expect(() =>
      getAssociatedTokenAddressPQ(USDC_MAINNET_MINT, signer.address, {
        allowOwnerOffCurve: false,
      })
    ).toThrow(TokenOwnerOffCurveError);

    // Token-2022 ATA also works seamlessly when allowOwnerOffCurve defaults to true
    const ata2022 = getAssociatedTokenAddressPQ(USDC_MAINNET_MINT, signer.address, {
      tokenProgramId: TOKEN_2022_PROGRAM_ID,
    });
    expect(ata2022.tokenProgramId).toBe(TOKEN_2022_PROGRAM_ID);
    expect(ata2022.ownerIsOffCurve).toBe(true);
  });

  it("builds, signs, and verifies mixed ML-DSA-44 + Ed25519 Anchor TxV2 transactions", async () => {
    const pqFeePayer = MlDsa44Signer.generate(new Uint8Array(32).fill(12));
    const edCoSigner = Ed25519Signer.generate(new Uint8Array(32).fill(13));
    const programId = encodeBase58(new Uint8Array(32).fill(0x42));
    const blockhash = new Uint8Array(32).fill(0x99);

    const built = buildV2Transaction({
      feePayer: pqFeePayer.address,
      lifetimeSpecifier: blockhash,
      config: {
        priorityFee: 10_000n,
        computeUnitLimit: 150_000,
        heapSize: 65_536,
      },
      instructions: [
        {
          programId,
          keys: [
            { pubkey: pqFeePayer.address, isSigner: true, isWritable: true },
            { pubkey: edCoSigner.address, isSigner: true, isWritable: false },
            { pubkey: SYSTEM_PROGRAM_ID_BYTES, isSigner: false, isWritable: false },
          ],
          data: new Uint8Array([0xde, 0xad, 0xbe, 0xef]),
        },
      ],
    });

    expect(built.version).toBe(2);
    expect(built.serializedMessage[0]).toBe(V2_MESSAGE_PREFIX);
    expect(built.message.header.numRequiredSignatures).toBe(2);
    expect(built.message.header.numReadonlySignedAccounts).toBe(1);

    // Supply signers in reverse order to verify canonical ordering
    const signed = await signV2Transaction(built.message, [edCoSigner, pqFeePayer]);
    expect(signed.txidHex).toBe(built.txidHex);

    const decoded = deserializeTransactionV2(signed.wireBytes);
    expect(decoded.signatures[0]!.scheme).toBe(SIGNATURE_SCHEME_ML_DSA_44);
    expect(decoded.signatures[1]!.scheme).toBe(SIGNATURE_SCHEME_ED25519);

    const verification = verifyTransactionV2Signatures(decoded);
    expect(verification.valid).toBe(true);

    const breakdown = inspectTransactionV2Bytes(signed.wireBytes);
    expect(breakdown.signatureSlots[0]!.bytes).toBe(ML_DSA_44_TYPED_SLOT_BYTES);
    expect(breakdown.signatureSlots[1]!.bytes).toBe(65);
  });

  it("preserves program return data, null, and omitted fields in TxV2 simulations", async () => {
    const transport = createJsonRpcV2Transport("https://rpc.invalid");
    const wire = new Uint8Array([1, 2, 3]);
    const programId = encodeBase58(SYSTEM_PROGRAM_ID_BYTES);
    const returnData = { programId, data: ["AQAA", "base64"] };
    const response = (fields: object) =>
      Response.json({ result: { value: { err: null, logs: [], ...fields } } });
    const rpc = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response({ returnData }))
      .mockResolvedValueOnce(response({ returnData: null }))
      .mockResolvedValueOnce(response({}));
    try {
      const result = await transport.simulateTransactionV2(wire);
      expect(result.returnData?.programId).toBe(programId);
      expect(result.returnData?.data).toEqual(["AQAA", "base64"]);
      expect((await transport.simulateTransactionV2(wire)).returnData).toBeNull();
      expect((await transport.simulateTransactionV2(wire)).returnData).toBeUndefined();
    } finally {
      rpc.mockRestore();
    }
  });

  it("supports AnchorPqProvider sendV2, simulateV2, and off-curve ATA helper", async () => {
    const pqWallet = MlDsa44Signer.generate(new Uint8Array(32).fill(21));
    const receivedWires: Uint8Array[] = [];

    const mockTransport: RpcV2Transport = {
      async getLatestBlockhash() {
        return {
          blockhash: encodeBase58(new Uint8Array(32).fill(0xab)),
          lastValidBlockHeight: 1_050_000,
        };
      },
      async sendTransactionV2(wireBytes) {
        const parsed = deserializeTransactionV2(wireBytes);
        const check = verifyTransactionV2Signatures(parsed);
        if (!check.valid) throw new Error("Mock validator rejected invalid TxV2");
        receivedWires.push(wireBytes);
        return inspectTransactionV2Bytes(wireBytes).txidHex;
      },
      async simulateTransactionV2(wireBytes) {
        const parsed = deserializeTransactionV2(wireBytes);
        const check = verifyTransactionV2Signatures(parsed);
        return {
          err: check.valid ? null : "SignatureVerificationFailed",
          logs: ["Program 11111111111111111111111111111111 invoke [1]", "Program success"],
          unitsConsumed: 1890,
        };
      },
    };

    const provider = new AnchorPqProvider({
      transport: mockTransport,
      wallet: pqWallet,
      defaultConfig: { computeUnitLimit: 50_000 },
    });

    const ata = provider.getAssociatedTokenAddress(USDC_MAINNET_MINT);
    expect(ata.ownerIsOffCurve).toBe(true);

    const ix = {
      programId: SYSTEM_PROGRAM_ID_BYTES,
      keys: [
        { pubkey: pqWallet.address, isSigner: true, isWritable: true },
        { pubkey: ata.address, isSigner: false, isWritable: true },
      ],
      data: new Uint8Array([1, 2, 3, 4]),
    };

    const sim = await provider.simulateV2([ix]);
    expect(sim.simulation.err).toBeNull();
    expect(sim.simulation.unitsConsumed).toBe(1890);
    expect(sim.simulation.returnData).toBeUndefined();

    const sent = await provider.sendV2([ix]);
    expect(sent.signatureOrTxid).toBe(sent.txidHex);
    expect(receivedWires.length).toBe(1);
  });
});
