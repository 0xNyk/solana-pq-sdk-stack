import { describe, expect, it } from "vitest";
import {
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SolanaSignIn,
  StandardConnect,
  ReferencePqWallet,
  decodeBase58,
  generateMlDsa44Keypair,
  mlDsa44Sign,
} from "@solana/wallet-standard-pq";
import {
  createSignInMessagePQ,
  parseSignInMessagePQ,
  verifySignInPQ,
} from "@solana/siws-pq";

describe("@solana/siws-pq", () => {
  it("creates and parses canonical SIWS messages cleanly", () => {
    const created = createSignInMessagePQ({
      domain: "pq.vardek.xyz",
      address: "11111111111111111111111111111111",
      statement: "Sign in to Vardek PQ Workbench",
      uri: "https://pq.vardek.xyz",
      version: "1",
      chainId: "edgenet",
      nonce: "pq-nonce-20261220",
      issuedAt: "2026-12-20T03:00:00.000Z",
      resources: ["https://pq.vardek.xyz/simd-0759"],
    });

    const parsed = parseSignInMessagePQ(created.bytes);
    expect(parsed.domain).toBe("pq.vardek.xyz");
    expect(parsed.address).toBe("11111111111111111111111111111111");
    expect(parsed.statement).toBe("Sign in to Vardek PQ Workbench");
    expect(parsed.nonce).toBe("pq-nonce-20261220");
    expect(parsed.resources).toEqual(["https://pq.vardek.xyz/simd-0759"]);
  });

  it("verifies valid ML-DSA-44 and Ed25519 SIWS outputs end-to-end", async () => {
    const wallet = ReferencePqWallet.create({
      mlDsa44Seed: new Uint8Array(32).fill(71),
      ed25519Seed: new Uint8Array(32).fill(72),
    });
    const { accounts } = await wallet.features[StandardConnect].connect();
    const pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
    const edAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ED25519)!;

    const pqInput = {
      domain: "pq.vardek.xyz",
      address: pqAccount.address,
      statement: "Authenticate ML-DSA-44 account",
      nonce: "nonce-pq-001",
      issuedAt: "2026-12-20T03:00:00.000Z",
      expirationTime: "2026-12-20T04:00:00.000Z",
    };
    const [pqOutput] = await wallet.features[SolanaSignIn].signIn(pqInput);
    const pqRes = verifySignInPQ(pqInput, pqOutput!, {
      nowMs: Date.parse("2026-12-20T03:30:00.000Z"),
    });
    expect(pqRes.valid).toBe(true);
    expect(pqRes.checks.schemeConsistent).toBe(true);
    expect(pqRes.checks.offCurveInvariant).toBe(true);
    expect(pqRes.checks.addressMatchesPda).toBe(true);
    expect(pqRes.checks.signatureValid).toBe(true);

    const edInput = {
      domain: "pq.vardek.xyz",
      address: edAccount.address,
      statement: "Authenticate Ed25519 account",
      nonce: "nonce-ed-001",
    };
    const [edOutput] = await wallet.features[SolanaSignIn].signIn(edInput);
    const edRes = verifySignInPQ(edInput, edOutput!);
    expect(edRes.valid).toBe(true);
    expect(edRes.signatureType).toBe("ed25519");
  });

  it("rejects tampered messages, wrong context, wrong bump, mismatched address, and forged signatures", async () => {
    const wallet = ReferencePqWallet.create({
      mlDsa44Seed: new Uint8Array(32).fill(81),
      ed25519Seed: new Uint8Array(32).fill(82),
    });
    const { accounts } = await wallet.features[StandardConnect].connect();
    const pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
    const edAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ED25519)!;

    const input = {
      domain: "pq.vardek.xyz",
      address: pqAccount.address,
      statement: "Approve session",
      nonce: "nonce-secure-123",
      expirationTime: "2026-12-20T04:00:00.000Z",
    };
    const [output] = await wallet.features[SolanaSignIn].signIn(input);
    const validOut = output!;

    // 1. Tampered message
    const tamperedMsg = new TextEncoder().encode(
      new TextDecoder().decode(validOut.signedMessage).replace("Approve session", "Drain wallet")
    );
    expect(
      verifySignInPQ({ ...input, statement: "Drain wallet" }, { ...validOut, signedMessage: tamperedMsg }, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 2. Wrong FIPS 204 signing context (empty context)
    const kp = wallet.getKeypairRecord(pqAccount.address)!;
    const emptyCtxSig = mlDsa44Sign(kp.secretKey, validOut.signedMessage);
    expect(
      verifySignInPQ(input, { ...validOut, signature: emptyCtxSig }, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 3. Wrong PDA bump
    expect(
      verifySignInPQ(input, { ...validOut, bump: (validOut.bump + 255) & 0xff }, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 4. Mismatched public key
    const otherKp = generateMlDsa44Keypair(new Uint8Array(32).fill(99));
    expect(
      verifySignInPQ(input, { ...validOut, publicKey: otherKp.publicKey }, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 5. On-curve Ed25519 address masquerading as ML-DSA-44
    const forgedMsg = createSignInMessagePQ({
      domain: "pq.vardek.xyz",
      address: edAccount.address,
      statement: "Approve session",
      nonce: "nonce-secure-123",
    });
    const forgedOut = {
      ...validOut,
      account: { ...validOut.account, address: edAccount.address },
      signedMessage: forgedMsg.bytes,
      signature: mlDsa44Sign(kp.secretKey, forgedMsg.bytes, decodeBase58(edAccount.address)),
    };
    const onCurveRes = verifySignInPQ({ ...input, address: edAccount.address }, forgedOut);
    expect(onCurveRes.valid).toBe(false);
    expect(onCurveRes.reason).toContain("off-curve");

    // 6. Wrong nonce / domain
    expect(
      verifySignInPQ({ ...input, nonce: "different-nonce" }, validOut, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 7. Expired message
    expect(
      verifySignInPQ(input, validOut, {
        nowMs: Date.parse("2026-12-20T05:00:00.000Z"),
      }).valid
    ).toBe(false);

    // 8. Flipped byte in ML-DSA-44 signature
    const badSig = new Uint8Array(validOut.signature);
    badSig[10] = (badSig[10] ?? 0) ^ 0x01;
    expect(
      verifySignInPQ(input, { ...validOut, signature: badSig }, {
        nowMs: Date.parse("2026-12-20T03:00:00.000Z"),
      }).valid
    ).toBe(false);
  });
});
