import { describe, expect, it } from "vitest";
import {
  ED25519_TYPED_SLOT_BYTES,
  FN_DSA_512_TYPED_SLOT_BYTES,
  MAX_TX_V2_SIZE,
  ML_DSA_44_PUBLIC_KEY_BYTES,
  ML_DSA_44_SIGNATURE_BYTES,
  ML_DSA_44_TYPED_SLOT_BYTES,
  SCHEME_WIRE_SPECS,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_FN_DSA_512,
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  SolanaSignTypedMessage,
  SolanaSignTypedTransaction,
  StandardConnect,
  StandardDisconnect,
  V2_MESSAGE_PREFIX,
  ReferencePqWallet,
  bytesToHex,
  computeTransactionV2Id,
  createPqWalletRegistry,
  decodeBase58,
  deriveTypedSignerAddress,
  deserializeTransactionV2,
  encodeBase58,
  generateEd25519Keypair,
  generateMlDsa44Keypair,
  inspectTransactionV2Bytes,
  isOnEd25519Curve,
  mlDsa44Sign,
  mlDsa44Verify,
  serializeMessageV2,
  serializeTransactionV2,
  verifyTransactionV2Signatures,
  verifyTypedSignerAddress,
  type MessageV2,
} from "@solana/wallet-standard-pq";

describe("@solana/wallet-standard-pq", () => {
  it("matches SIMD-0759 scheme discriminants and wire slot sizes", () => {
    expect(SIGNATURE_SCHEME_ED25519).toBe(0x00);
    expect(SIGNATURE_SCHEME_ML_DSA_44).toBe(0x01);
    expect(SIGNATURE_SCHEME_FN_DSA_512).toBe(0x02);
    expect(ED25519_TYPED_SLOT_BYTES).toBe(65);
    expect(ML_DSA_44_TYPED_SLOT_BYTES).toBe(3734);
    expect(FN_DSA_512_TYPED_SLOT_BYTES).toBe(1565);
    expect(SCHEME_WIRE_SPECS[SIGNATURE_SCHEME_ML_DSA_44].active).toBe(true);
    expect(SCHEME_WIRE_SPECS[SIGNATURE_SCHEME_FN_DSA_512].active).toBe(false);
    expect(encodeBase58(SYSTEM_PROGRAM_ID_BYTES)).toBe("11111111111111111111111111111111");
    expect(decodeBase58("11111111111111111111111111111111")).toEqual(SYSTEM_PROGRAM_ID_BYTES);
  });

  it("derives off-curve System Program PDAs for real FIPS 204 ML-DSA-44 keypairs", () => {
    for (let i = 0; i < 5; i++) {
      const seed = new Uint8Array(32).fill(i + 1);
      const kp = generateMlDsa44Keypair(seed);
      expect(kp.publicKey.length).toBe(ML_DSA_44_PUBLIC_KEY_BYTES);
      expect(kp.addressBytes.length).toBe(32);
      expect(isOnEd25519Curve(kp.addressBytes)).toBe(false);
      expect(kp.bump).toBeGreaterThanOrEqual(0);
      expect(kp.bump).toBeLessThanOrEqual(255);

      const check = verifyTypedSignerAddress(
        kp.address,
        SIGNATURE_SCHEME_ML_DSA_44,
        kp.publicKey,
        kp.bump
      );
      expect(check.valid).toBe(true);
      expect(check.derivedAddress).toBe(kp.address);

      // Re-deriving with explicit bump produces identical address
      const rederived = deriveTypedSignerAddress(
        SIGNATURE_SCHEME_ML_DSA_44,
        kp.publicKey,
        kp.bump
      );
      expect(rederived.address).toBe(kp.address);
    }
  });

  it("rejects wrong bump, substituted pubkey, and on-curve address for ML-DSA-44", () => {
    const kp1 = generateMlDsa44Keypair(new Uint8Array(32).fill(11));
    const kp2 = generateMlDsa44Keypair(new Uint8Array(32).fill(22));
    const ed = generateEd25519Keypair(new Uint8Array(32).fill(33));

    const wrongBump = verifyTypedSignerAddress(
      kp1.address,
      SIGNATURE_SCHEME_ML_DSA_44,
      kp1.publicKey,
      (kp1.bump + 255) & 0xff
    );
    expect(wrongBump.valid).toBe(false);

    const wrongPk = verifyTypedSignerAddress(
      kp1.address,
      SIGNATURE_SCHEME_ML_DSA_44,
      kp2.publicKey,
      kp1.bump
    );
    expect(wrongPk.valid).toBe(false);

    const onCurveClaim = verifyTypedSignerAddress(
      ed.address,
      SIGNATURE_SCHEME_ML_DSA_44,
      kp1.publicKey,
      kp1.bump
    );
    expect(onCurveClaim.valid).toBe(false);
    expect(onCurveClaim.reason).toContain("off-curve");
  });

  it("matches the finalized Edgenet TxV2 ID for the serialized message", () => {
    // getTransaction(base64), slot 1264185: the first 164 bytes are the message;
    // the remaining 3734 bytes are the ML-DSA-44 signature slot.
    const message = Buffer.from(
      "ggEAAQwAAAA4TJRlSoOqbSAzf3PBKJ7axYKc49HsSkajri9rYgPhzAED2QBJmqrnEjUJqSR4zjtX" +
      "7niDzrWxLuNj7DjZheYxLphVNYwWIPdqNVW0anZXGyqGiAS7arfuDgkK148KWwiKbwAAAAAAAAAA" +
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA6AMAAAAAAAQCAgwAAAECAAAAiBMAAAAAAAA=",
      "base64"
    );
    const expectedId = "de22acfe8aafb142047ff3f9c1c6dd38523d4fb5f085e2f0543672a6224c3f19";
    expect(bytesToHex(computeTransactionV2Id(message))).toBe(expectedId);
  });

  it("serializes, deserializes, inspects, and verifies TxV2 wire payloads", async () => {
    const wallet = ReferencePqWallet.create({
      mlDsa44Seed: new Uint8Array(32).fill(42),
      ed25519Seed: new Uint8Array(32).fill(43),
    });
    const registry = createPqWalletRegistry();
    const unregister = registry.register(wallet);
    expect(registry.getWallets().length).toBe(1);

    const { accounts } = await wallet.features[StandardConnect].connect();
    expect(accounts.length).toBe(2);
    const pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
    const edAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ED25519)!;

    const recipient = new Uint8Array(32).fill(9);
    const blockhash = new Uint8Array(32).fill(7);
    const message: MessageV2 = {
      header: {
        numRequiredSignatures: 1,
        numReadonlySignedAccounts: 0,
        numReadonlyUnsignedAccounts: 1,
      },
      config: {
        priorityFee: 5000n,
        computeUnitLimit: 200_000,
      },
      lifetimeSpecifier: blockhash,
      accountKeys: [decodeBase58(pqAccount.address), recipient, SYSTEM_PROGRAM_ID_BYTES],
      instructions: [
        {
          programIdIndex: 2,
          accountKeyIndexes: new Uint8Array([0, 1]),
          data: new Uint8Array([2, 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0]),
        },
      ],
    };

    const unsignedMsgBytes = serializeMessageV2(message);
    expect(unsignedMsgBytes[0]).toBe(V2_MESSAGE_PREFIX);

    const [signedOut] = await wallet.features[SolanaSignTypedTransaction].signTypedTransaction({
      transaction: unsignedMsgBytes,
      account: pqAccount,
      chain: "solana:edgenet",
    });

    expect(signedOut!.signature.wireBytes.length).toBe(ML_DSA_44_TYPED_SLOT_BYTES);
    expect(signedOut!.txid).toEqual(computeTransactionV2Id(unsignedMsgBytes));

    const parsed = deserializeTransactionV2(signedOut!.signedTransaction);
    expect(parsed.signatures.length).toBe(1);
    expect(parsed.signatures[0]!.scheme).toBe(SIGNATURE_SCHEME_ML_DSA_44);
    expect(parsed.signatures[0]!.signature.length).toBe(ML_DSA_44_SIGNATURE_BYTES);

    const verified = verifyTransactionV2Signatures(parsed);
    expect(verified.valid).toBe(true);

    const breakdown = inspectTransactionV2Bytes(signedOut!.signedTransaction);
    expect(breakdown.txidHex).toBe(bytesToHex(signedOut!.txid));
    expect(breakdown.totalBytes).toBe(unsignedMsgBytes.length + ML_DSA_44_TYPED_SLOT_BYTES);
    expect(breakdown.totalBytes).toBeLessThan(MAX_TX_V2_SIZE);
    expect(breakdown.signatureSlots[0]!.bytes).toBe(3734);

    // Reject trailing bytes (wincode::deserialize_exact parity)
    const withTrailing = new Uint8Array(signedOut!.signedTransaction.length + 1);
    withTrailing.set(signedOut!.signedTransaction);
    expect(() => deserializeTransactionV2(withTrailing)).toThrow(/Trailing bytes/);

    // Tampered signature must fail verification
    const tampered = new Uint8Array(signedOut!.signedTransaction);
    tampered[tampered.length - 1] = (tampered[tampered.length - 1] ?? 0) ^ 0xff;
    const tamperedParsed = deserializeTransactionV2(tampered);
    expect(verifyTransactionV2Signatures(tamperedParsed).valid).toBe(false);

    // Test signTypedMessage with FIPS 204 address context
    const payload = new TextEncoder().encode("SIMD-0759 typed message test");
    const [msgOut] = await wallet.features[SolanaSignTypedMessage].signTypedMessage({
      message: payload,
      account: pqAccount,
    });
    expect(
      mlDsa44Verify(msgOut!.publicKey, payload, msgOut!.signature, decodeBase58(pqAccount.address))
    ).toBe(true);
    expect(mlDsa44Verify(msgOut!.publicKey, payload, msgOut!.signature)).toBe(false);

    // Ed25519 signTypedMessage also works
    const [edMsgOut] = await wallet.features[SolanaSignTypedMessage].signTypedMessage({
      message: payload,
      account: edAccount,
    });
    expect(edMsgOut!.schemeId).toBe(SIGNATURE_SCHEME_ED25519);
    expect(edMsgOut!.signature.length).toBe(64);

    await wallet.features[StandardDisconnect].disconnect();
    expect(wallet.accounts.length).toBe(0);
    unregister();
    expect(registry.getWallets().length).toBe(0);
  });

  it("enforces the 8192-byte SIMD-0742 TxV2 cap for 3x ML-DSA-44 signers", () => {
    const kps = [1, 2, 3].map((n) => generateMlDsa44Keypair(new Uint8Array(32).fill(n + 50)));
    const msg: MessageV2 = {
      header: {
        numRequiredSignatures: 3,
        numReadonlySignedAccounts: 0,
        numReadonlyUnsignedAccounts: 1,
      },
      config: {},
      lifetimeSpecifier: new Uint8Array(32).fill(5),
      accountKeys: [...kps.map((k) => k.addressBytes), SYSTEM_PROGRAM_ID_BYTES],
      instructions: [],
    };
    const msgBytes = serializeMessageV2(msg);
    const sigs = kps.map((kp) => ({
      scheme: SIGNATURE_SCHEME_ML_DSA_44,
      bump: kp.bump,
      publicKey: kp.publicKey,
      signature: mlDsa44Sign(kp.secretKey, msgBytes, kp.addressBytes),
    }));

    // 3 * 3734 = 11202 B > 8192 B
    expect(() => serializeTransactionV2({ message: msg, signatures: sigs })).toThrow(
      /exceeds SIMD-0742 limit/
    );
    const oversized = serializeTransactionV2({ message: msg, signatures: sigs }, { allowOversize: true });
    expect(oversized.length).toBeGreaterThan(MAX_TX_V2_SIZE);
  });
});
