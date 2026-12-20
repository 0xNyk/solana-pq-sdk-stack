import { performance } from "node:perf_hooks";
import {
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  SolanaSignIn,
  StandardConnect,
  ReferencePqWallet,
  deserializeTransactionV2,
  generateEd25519Keypair,
  generateMlDsa44Keypair,
  mlDsa44Sign,
  mlDsa44Verify,
  verifyTransactionV2Signatures,
} from "@solana/wallet-standard-pq";
import { verifySignInPQ } from "@solana/siws-pq";
import {
  MlDsa44Signer,
  buildV2Transaction,
  getAssociatedTokenAddressPQ,
  signV2Transaction,
} from "@solana/anchor-pq";
import { ed25519 } from "@noble/curves/ed25519";

interface BenchStats {
  readonly label: string;
  readonly iterations: number;
  readonly meanMs: number;
  readonly medianMs: number;
  readonly p95Ms: number;
}

function summarize(label: string, samples: number[]): BenchStats {
  const sorted = [...samples].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] ?? 0;
  return {
    label,
    iterations: sorted.length,
    meanMs: Number((sum / sorted.length).toFixed(3)),
    medianMs: Number(median.toFixed(3)),
    p95Ms: Number(p95.toFixed(3)),
  };
}

async function runBench(): Promise<void> {
  const N = 25;
  const msg = new TextEncoder().encode("SIMD-0759 Post-Quantum Solana Benchmark Payload 2026");

  // Warmup
  const warmKp = generateMlDsa44Keypair();
  const warmSig = mlDsa44Sign(warmKp.secretKey, msg, warmKp.addressBytes);
  mlDsa44Verify(warmKp.publicKey, msg, warmSig, warmKp.addressBytes);

  const mlKeygenSamples: number[] = [];
  const mlSignSamples: number[] = [];
  const mlVerifySamples: number[] = [];
  const edKeygenSamples: number[] = [];
  const edSignSamples: number[] = [];
  const edVerifySamples: number[] = [];
  const txRoundtripSamples: number[] = [];
  const siwsSamples: number[] = [];
  const ataSamples: number[] = [];

  for (let i = 0; i < N; i++) {
    let t0 = performance.now();
    const kp = generateMlDsa44Keypair();
    mlKeygenSamples.push(performance.now() - t0);

    t0 = performance.now();
    const sig = mlDsa44Sign(kp.secretKey, msg, kp.addressBytes);
    mlSignSamples.push(performance.now() - t0);

    t0 = performance.now();
    const ok = mlDsa44Verify(kp.publicKey, msg, sig, kp.addressBytes);
    mlVerifySamples.push(performance.now() - t0);
    if (!ok) throw new Error("ML-DSA-44 verify failed during benchmark");

    t0 = performance.now();
    const ed = generateEd25519Keypair();
    edKeygenSamples.push(performance.now() - t0);

    t0 = performance.now();
    const edSig = ed25519.sign(msg, ed.secretKey);
    edSignSamples.push(performance.now() - t0);

    t0 = performance.now();
    const edOk = ed25519.verify(edSig, msg, ed.publicKey, { zip215: false });
    edVerifySamples.push(performance.now() - t0);
    if (!edOk) throw new Error("Ed25519 verify failed during benchmark");
  }

  const signer = MlDsa44Signer.generate();
  const blockhash = new Uint8Array(32).fill(7);
  const recipient = new Uint8Array(32).fill(8);
  const usdcMint = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

  for (let i = 0; i < N; i++) {
    const t0 = performance.now();
    const built = buildV2Transaction({
      feePayer: signer.address,
      lifetimeSpecifier: blockhash,
      config: { priorityFee: 5000n, computeUnitLimit: 200_000 },
      instructions: [
        {
          programId: SYSTEM_PROGRAM_ID_BYTES,
          keys: [
            { pubkey: signer.address, isSigner: true, isWritable: true },
            { pubkey: recipient, isSigner: false, isWritable: true },
          ],
          data: new Uint8Array([2, 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0]),
        },
      ],
    });
    const signed = await signV2Transaction(built.message, [signer]);
    const decoded = deserializeTransactionV2(signed.wireBytes);
    const verified = verifyTransactionV2Signatures(decoded);
    txRoundtripSamples.push(performance.now() - t0);
    if (!verified.valid) throw new Error("TxV2 roundtrip verify failed");

    const tAta = performance.now();
    getAssociatedTokenAddressPQ(usdcMint, signer.address, {
      pqSigner: {
        schemeId: SIGNATURE_SCHEME_ML_DSA_44,
        publicKey: signer.publicKey,
        bump: signer.bump,
      },
    });
    ataSamples.push(performance.now() - tAta);
  }

  const wallet = ReferencePqWallet.create();
  const { accounts } = await wallet.features[StandardConnect].connect();
  const pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44)!;
  const siwsInput = {
    domain: "pq.vardek.xyz",
    address: pqAccount.address,
    statement: "Benchmark SIWS-PQ",
    nonce: "bench-nonce",
  };
  for (let i = 0; i < N; i++) {
    const t0 = performance.now();
    const [out] = await wallet.features[SolanaSignIn].signIn(siwsInput);
    const res = verifySignInPQ(siwsInput, out!);
    siwsSamples.push(performance.now() - t0);
    if (!res.valid) throw new Error("SIWS-PQ benchmark failed");
  }

  const rows = [
    summarize("ML-DSA-44 keygen + off-curve PDA", mlKeygenSamples),
    summarize("ML-DSA-44 sign (FIPS 204 ctx=addr)", mlSignSamples),
    summarize("ML-DSA-44 verify (FIPS 204 ctx=addr)", mlVerifySamples),
    summarize("Ed25519 keygen", edKeygenSamples),
    summarize("Ed25519 sign", edSignSamples),
    summarize("Ed25519 verify", edVerifySamples),
    summarize("TxV2 build + ML-DSA-44 sign + decode + verify", txRoundtripSamples),
    summarize("SIWS-PQ signIn + verifySignInPQ", siwsSamples),
    summarize("Off-curve ATA derive + PDA proof check", ataSamples),
  ];

  console.log(JSON.stringify(rows, null, 2));
}

void runBench();
