import {
  MAX_TX_V2_SIZE,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  SolanaSignIn,
  StandardConnect,
  ReferencePqWallet,
  bytesToHex,
  deserializeTransactionV2,
  inspectTransactionV2Bytes,
  isOnEd25519Curve,
  verifyTransactionV2Signatures,
  type PqWalletAccount,
  type SolanaSignInPQOutput,
} from "@solana/wallet-standard-pq";
import { verifySignInPQ } from "@solana/siws-pq";
import {
  Ed25519Signer,
  MlDsa44Signer,
  TOKEN_2022_PROGRAM_ID,
  buildV2Transaction,
  getAssociatedTokenAddressPQ,
  signV2Transaction,
} from "@solana/anchor-pq";

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

let wallet: ReferencePqWallet | null = null;
let pqAccount: PqWalletAccount | null = null;
let edAccount: PqWalletAccount | null = null;
let lastSiwsOutput: SolanaSignInPQOutput | null = null;
let lastSiwsInput = {
  domain: "pq.vardek.xyz",
  statement: "Authenticate Post-Quantum ML-DSA-44 Solana Wallet",
  uri: "https://pq.vardek.xyz",
  version: "1",
  chainId: "edgenet",
  nonce: "pq-demo-" + Math.random().toString(16).slice(2, 10),
  issuedAt: new Date().toISOString(),
};

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

function setStatus(id: string, ok: boolean, message: string): void {
  const node = el<HTMLElement>(id);
  node.className = `status ${ok ? "ok" : "err"}`;
  node.textContent = message;
}

async function handleGenerateWallet(): Promise<void> {
  const t0 = performance.now();
  wallet = ReferencePqWallet.create({ name: "Vardek Browser PQ Wallet" });
  const { accounts } = await wallet.features[StandardConnect].connect();
  const elapsed = performance.now() - t0;

  pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44) ?? null;
  edAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ED25519) ?? null;
  if (!pqAccount || !edAccount) return;

  const offCurve = !isOnEd25519Curve(
    wallet.getKeypairRecord(pqAccount.address)!.addressBytes
  );
  el("pq-address").textContent = pqAccount.address;
  el("pq-bump").textContent = String(pqAccount.bump);
  el("pq-pk-len").textContent = `${pqAccount.publicKey.length} bytes (FIPS 204 ML-DSA-44)`;
  el("pq-offcurve").textContent = offCurve ? "YES (System Program PDA, no Ed25519 privkey exists)" : "NO";
  el("pq-keygen-ms").textContent = `${elapsed.toFixed(2)} ms`;

  // Derive off-curve ATAs immediately
  const splAta = getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, {
    pqSigner: {
      schemeId: SIGNATURE_SCHEME_ML_DSA_44,
      publicKey: pqAccount.publicKey,
      bump: pqAccount.bump,
    },
  });
  const t22Ata = getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, {
    tokenProgramId: TOKEN_2022_PROGRAM_ID,
  });

  el("ata-spl").textContent = `${splAta.address} (bump ${splAta.bump})`;
  el("ata-t22").textContent = `${t22Ata.address} (bump ${t22Ata.bump})`;
  setStatus("ata-status", true, "Off-curve ATA derivation succeeded (allowOwnerOffCurve = true)");

  el<HTMLButtonElement>("btn-siws").disabled = false;
  el<HTMLButtonElement>("btn-txv2").disabled = false;
  el<HTMLButtonElement>("btn-ata-legacy").disabled = false;
}

function handleTestLegacyAtaCrash(): void {
  if (!pqAccount) return;
  try {
    getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, { allowOwnerOffCurve: false });
    setStatus("ata-status", true, "Unexpectedly succeeded");
  } catch (err) {
    setStatus("ata-status", false, (err as Error).message);
  }
}

async function handleSignSiws(): Promise<void> {
  if (!wallet || !pqAccount) return;
  lastSiwsInput = {
    ...lastSiwsInput,
    nonce: "pq-demo-" + Math.random().toString(16).slice(2, 10),
    issuedAt: new Date().toISOString(),
  };

  const t0 = performance.now();
  const [output] = await wallet.features[SolanaSignIn].signIn({
    ...lastSiwsInput,
    address: pqAccount.address,
  });
  const signMs = performance.now() - t0;
  lastSiwsOutput = output!;

  const t1 = performance.now();
  const verify = verifySignInPQ({ ...lastSiwsInput, address: pqAccount.address }, lastSiwsOutput);
  const verifyMs = performance.now() - t1;

  el("siws-message").textContent = new TextDecoder().decode(lastSiwsOutput.signedMessage);
  el("siws-meta").textContent =
    `scheme=0x01 (ml-dsa-44) | sig=${lastSiwsOutput.signature.length} B | pk=${lastSiwsOutput.publicKey.length} B | bump=${lastSiwsOutput.bump} | sign=${signMs.toFixed(2)} ms | verify=${verifyMs.toFixed(2)} ms`;
  setStatus(
    "siws-status",
    verify.valid,
    verify.valid
      ? "VERIFIED: PDA + off-curve invariant + FIPS 204 context (address) passed"
      : `REJECTED: ${verify.reason}`
  );
  el<HTMLButtonElement>("btn-siws-tamper").disabled = false;
}

function handleTamperSiws(): void {
  if (!lastSiwsOutput || !pqAccount) return;
  const tamperedText = new TextDecoder()
    .decode(lastSiwsOutput.signedMessage)
    .replace("Authenticate", "Drain");
  const tamperedOut: SolanaSignInPQOutput = {
    ...lastSiwsOutput,
    signedMessage: new TextEncoder().encode(tamperedText),
  };
  const verify = verifySignInPQ(
    { ...lastSiwsInput, statement: tamperedText, address: pqAccount.address },
    tamperedOut
  );
  setStatus(
    "siws-status",
    verify.valid,
    verify.valid ? "UNEXPECTED PASS" : `TAMPER REJECTED: ${verify.reason}`
  );
}

async function handleBuildAndSignTxV2(): Promise<void> {
  if (!wallet || !pqAccount || !edAccount) return;
  const includeEd = el<HTMLInputElement>("chk-ed-cosigner").checked;
  const pqRecord = wallet.getKeypairRecord(pqAccount.address)!;
  const edRecord = wallet.getKeypairRecord(edAccount.address)!;

  const pqSigner = new MlDsa44Signer(pqRecord);
  const edSigner = new Ed25519Signer(edRecord);
  const recipient = new Uint8Array(32).fill(0x55);
  const blockhash = new Uint8Array(32);
  crypto.getRandomValues(blockhash);

  const keys = [
    { pubkey: pqSigner.address, isSigner: true, isWritable: true },
    { pubkey: recipient, isSigner: false, isWritable: true },
  ];
  if (includeEd) {
    keys.push({ pubkey: edSigner.address, isSigner: true, isWritable: false });
  }

  const built = buildV2Transaction({
    feePayer: pqSigner.address,
    lifetimeSpecifier: blockhash,
    config: { priorityFee: 5000n, computeUnitLimit: 200_000 },
    instructions: [
      {
        programId: SYSTEM_PROGRAM_ID_BYTES,
        keys,
        data: new Uint8Array([2, 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0]),
      },
    ],
  });

  const t0 = performance.now();
  const signed = await signV2Transaction(
    built.message,
    includeEd ? [pqSigner, edSigner] : [pqSigner]
  );
  const signMs = performance.now() - t0;

  const t1 = performance.now();
  const parsed = deserializeTransactionV2(signed.wireBytes);
  const verified = verifyTransactionV2Signatures(parsed);
  const verifyMs = performance.now() - t1;

  const breakdown = inspectTransactionV2Bytes(signed.wireBytes);

  // Render bar proportional to 8192 B SIMD-0742 cap
  const bar = el("tx-bar");
  const msgPct = (breakdown.messageBytes / MAX_TX_V2_SIZE) * 100;
  const pqBytes = breakdown.signatureSlots
    .filter((s) => s.scheme === SIGNATURE_SCHEME_ML_DSA_44)
    .reduce((a, b) => a + b.bytes, 0);
  const edBytes = breakdown.signatureSlots
    .filter((s) => s.scheme === SIGNATURE_SCHEME_ED25519)
    .reduce((a, b) => a + b.bytes, 0);
  const pqPct = (pqBytes / MAX_TX_V2_SIZE) * 100;
  const edPct = (edBytes / MAX_TX_V2_SIZE) * 100;
  const freePct = Math.max(0, 100 - msgPct - pqPct - edPct);

  bar.innerHTML = `
    <div class="bar-seg seg-msg" style="width:${msgPct.toFixed(2)}%" title="V2 Message: ${breakdown.messageBytes} B">msg</div>
    <div class="bar-seg seg-pq" style="width:${pqPct.toFixed(2)}%" title="ML-DSA-44 Slot: ${pqBytes} B">ML-DSA-44 (${pqBytes} B)</div>
    ${edBytes > 0 ? `<div class="bar-seg seg-ed" style="width:${edPct.toFixed(2)}%" title="Ed25519 Slot: ${edBytes} B">Ed</div>` : ""}
    <div class="bar-seg seg-free" style="width:${freePct.toFixed(2)}%" title="Remaining under 8192 B: ${breakdown.remainingUnder8KB} B">${breakdown.remainingUnder8KB} B free / 8192 B</div>
  `;

  const tbody = el("tx-table-body");
  tbody.innerHTML = `
    <tr><td>V2 Prefix + Header + ConfigMask + Blockhash + Counts</td><td>42 B</td><td>0x82 prefix, 3 B header, 4 B mask, 32 B blockhash, 2 B counts</td></tr>
    <tr><td>Account Keys (${parsed.message.accountKeys.length} x 32 B)</td><td>${breakdown.sections.accountKeysBytes} B</td><td>Static addresses (signers first)</td></tr>
    <tr><td>Config Values</td><td>${breakdown.sections.configValuesBytes} B</td><td>priorityFee (8 B) + computeUnitLimit (4 B)</td></tr>
    <tr><td>Instructions (headers + bodies)</td><td>${breakdown.sections.instructionHeadersBytes + breakdown.sections.instructionBodiesBytes} B</td><td>${parsed.message.instructions.length} instruction(s)</td></tr>
    ${breakdown.signatureSlots
      .map(
        (s) =>
          `<tr><td>Typed Signature #${s.index} (${s.schemeName})</td><td>${s.bytes} B</td><td>offset ${s.offset}, bump=${s.bump}, pk=${s.inlinePublicKeyBytes} B, sig=${s.signatureBytes} B</td></tr>`
      )
      .join("")}
    <tr><td><strong>Total TxV2 Wire Payload</strong></td><td><strong>${breakdown.totalBytes} B</strong></td><td><strong>${breakdown.remainingUnder8KB} B under SIMD-0742 8192 B cap</strong></td></tr>
  `;

  el("tx-txid").textContent = breakdown.txidHex;
  el("tx-wire-hex").textContent =
    bytesToHex(signed.wireBytes.subarray(0, 96)) +
    ` ... (${signed.wireBytes.length} bytes total)`;
  setStatus(
    "tx-status",
    verified.valid,
    verified.valid
      ? `VERIFIED TxV2: ${breakdown.signatureSlots.length} typed signature(s) valid | sign=${signMs.toFixed(2)} ms | verify=${verifyMs.toFixed(2)} ms`
      : "VERIFICATION FAILED"
  );
}

function init(): void {
  el("btn-keygen").addEventListener("click", () => void handleGenerateWallet());
  el("btn-ata-legacy").addEventListener("click", () => handleTestLegacyAtaCrash());
  el("btn-siws").addEventListener("click", () => void handleSignSiws());
  el("btn-siws-tamper").addEventListener("click", () => handleTamperSiws());
  el("btn-txv2").addEventListener("click", () => void handleBuildAndSignTxV2());
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}
