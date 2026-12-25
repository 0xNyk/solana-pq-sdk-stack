# Post-Quantum Solana TypeScript SDK Stack (SIMD-0759 / TxV2)

Reference TypeScript monorepo implementing Post-Quantum (FIPS 204 ML-DSA-44) support for Solana Wallet Standard, Sign-In With Solana (SIWS), Anchor TS v2, off-curve ATA derivation, and a standalone browser workbench ready for `pq.vardek.xyz`.

Aligned byte-for-byte with live Edgenet (`apfitzge/agave` `pq_tx_sdk_integration` / `blueshift-gg/solana-sdk` rev `68650ae`), SIMD-0742 (8,192 B TxV2 limit), SIMD-0759 (Typed Signatures & TxV2), and SIMD-0763 (BLAKE3 TxID).

## Packages & Deliverables

| Path | Package / Artifact | Purpose |
|---|---|---|
| `packages/wallet-standard-pq` | `@solana/wallet-standard-pq` | `SolanaTransactionVersion = 'legacy' \| 0 \| 1 \| 2`, `solana:signTypedTransaction`, `solana:signTypedMessage`, SIMD-0759 TxV2 wire serializer/inspector, off-curve System Program PDA derivation, and in-memory `ReferencePqWallet` (real FIPS 204 ML-DSA-44 + Ed25519). |
| `packages/siws-pq` | `@solana/siws-pq` | `createSignInMessagePQ`, `parseSignInMessagePQ`, and `verifySignInPQ` enforcing off-curve PDA derivation, address binding, and FIPS 204 `ctx = addressBytes`. |
| `packages/anchor-pq` | `@solana/anchor-pq` | Direct TxV2 `buildV2Transaction`, `signV2Transaction`, `sendV2`, `simulateV2`, `AnchorPqProvider`, and `getAssociatedTokenAddressPQ` (defaults `allowOwnerOffCurve = true`). |
| `demo/` & `demo/site/` | Standalone Browser Workbench | Zero-backend HTML/CSS/JS bundle ready to deploy on `pq.vardek.xyz`: live browser ML-DSA-44 keygen, off-curve ATA check, SIWS-PQ sign/verify + tamper test, and TxV2 wire byte inspector. |
| `UPSTREAM-PR-SPECS.md` | Upstream PR Proposals | Exact minimal file-by-file diffs for `anza-xyz/wallet-standard`, `phantom/sign-in-with-solana`, and `solana-foundation/anchor`. |

## SIMD-0759 Wire Format Summary

- **V2 Message Prefix:** `0x82` (`MESSAGE_VERSION_PREFIX | 2`).
- **Transaction Order:** `[SerializedMessageV2] || [TypedSignature_0] || ... || [TypedSignature_(n-1)]` (exact consumption, no trailing bytes).
- **Transaction ID (SIMD-0763):** `BLAKE3(b"solana-tx-message-v1" || SerializedMessageV2)` (32 bytes, displayed as lowercase hex on RPC). Signers still sign `SerializedMessageV2` directly.
- **Typed Signature Wire Slots:**
  - `0x00` Ed25519: `1 B scheme + 64 B sig = 65 B`
  - `0x01` ML-DSA-44 (FIPS 204): `1 B scheme + 1 B bump + 1,312 B pk + 2,420 B sig = 3,734 B`
  - `0x02` FN-DSA-512 (reserved): `1 B scheme + 1 B bump + 897 B pk + 666 B sig = 1,565 B`
- **ML-DSA-44 Signer Address (Off-Curve System Program PDA):**
  `create_program_address(&[b"typed-signer", &[0x01], &sha256(public_key), &[bump]], &SYSTEM_PROGRAM_ID)`
- **FIPS 204 Signing Context:** Pure mode with `ctx = signer_address_bytes` (32 bytes).

## Measured Pure-TS Benchmarks (Node v24.24.0, 25 iterations)

| Operation | Median (ms) | Mean (ms) | p95 (ms) |
|---|---:|---:|---:|
| ML-DSA-44 keygen + off-curve PDA | 1.830 | 1.974 | 2.341 |
| ML-DSA-44 sign (FIPS 204, `ctx = addr`) | 4.424 | 5.484 | 9.673 |
| ML-DSA-44 verify (FIPS 204, `ctx = addr`) | 1.436 | 1.565 | 2.140 |
| Ed25519 keygen | 0.450 | 1.842 | 0.651 |
| Ed25519 sign | 0.483 | 0.584 | 0.817 |
| Ed25519 verify | 1.889 | 2.075 | 2.771 |
| TxV2 build + ML-DSA-44 sign + decode + verify | 12.708 | 12.921 | 14.281 |
| SIWS-PQ `signIn` + `verifySignInPQ` | 3.746 | 3.849 | 4.508 |
| Off-curve ATA derive + PDA proof check | 0.442 | 0.473 | 0.617 |

## Local Commands

```bash
pnpm typecheck     # Strict TypeScript check across all packages, demo, and benchmarks
pnpm demo:build    # Rebuild standalone browser bundle into demo/site/
pnpm test          # Run full Vitest suite (wallet-standard-pq, siws-pq, anchor-pq, demo)
pnpm bench         # Run pure-TS FIPS 204 ML-DSA-44 vs Ed25519 benchmarks
```
