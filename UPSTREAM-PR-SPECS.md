# Upstream PR Specifications for Post-Quantum Solana (SIMD-0759)

Minimal, backwards-compatible upstream patch specifications for the three TypeScript ecosystem repositories that currently break on SIMD-0759 TxV2 and ML-DSA-44 off-curve signers.

---

## 1. `anza-xyz/wallet-standard` (audited at `c4d06f9f`)

### Root Breakages
1. `packages/core/features/src/signTransaction.ts:31` restricts `SolanaTransactionVersion` to `'legacy' | 0 | 1`.
2. `packages/core/features/src/signMessage.ts:53` and `packages/core/features/src/signIn.ts:132` hardcode `signatureType?: 'ed25519'`.
3. `packages/core/util/src/util.ts:70-74` checks `publicKey.length !== 32` and rejects 100% of 1,312-byte ML-DSA-44 public keys and off-curve System Program PDAs.
4. `packages/core/util/src/signMessage.ts:1,30` hardcodes `ed25519.verify`.

### Minimal Upstream Diff Proposal
```diff
--- a/packages/core/features/src/signTransaction.ts
+++ b/packages/core/features/src/signTransaction.ts
-export type SolanaTransactionVersion = 'legacy' | 0 | 1;
+export type SolanaTransactionVersion = 'legacy' | 0 | 1 | 2;
```

```diff
--- a/packages/core/features/src/signMessage.ts
+++ b/packages/core/features/src/signMessage.ts
+export type SolanaSignatureType = 'ed25519' | 'ml-dsa-44';
+export type SolanaSignatureSchemeId = 0x00 | 0x01;
+
 export interface SolanaSignMessageOutput {
     readonly signedMessage: Uint8Array;
     readonly signature: Uint8Array;
-    readonly signatureType?: 'ed25519';
+    readonly signatureType?: SolanaSignatureType;
+    readonly schemeId?: SolanaSignatureSchemeId;
+    readonly bump?: number;
+    readonly publicKey?: Uint8Array;
 }
```

Add new feature file `packages/core/features/src/signTypedTransaction.ts` defining `solana:signTypedTransaction` (version `1.0.0`) with `supportedTransactionVersions`, `supportedSignatureSchemes: readonly (0x00 | 0x01)[]`, and raw TxV2 wire input/output envelopes (matching `packages/wallet-standard-pq/src/types.ts`).

Update `packages/core/util/src/util.ts` (`addressMatchesPublicKey`) and `packages/core/util/src/signMessage.ts` (`verifySignMessage`) to branch on `signatureType === 'ml-dsa-44'`, derive the System Program PDA `[b"typed-signer", &[0x01], &sha256(pk), &[bump]]`, assert off-curve, and verify FIPS 204 `ml_dsa44.verify(pk, message, sig, addressBytes)`.

---

## 2. `phantom/sign-in-with-solana` (audited at `6f085ace`)

### Root Breakages
- Delegates verification to `@solana/wallet-standard-util`'s `verifySignIn()`, inheriting the 32-byte pubkey check and Ed25519-only verifier.
- SIWS spec text assumes 32-byte Ed25519 public keys and does not specify the FIPS 204 context parameter (`ctx = addressBytes`).

### Minimal Upstream Diff Proposal
1. Bump `@solana/wallet-standard-features` and `@solana/wallet-standard-util` once the PR above lands (or adopt `@solana/siws-pq`'s `verifySignInPQ` directly).
2. Add a "Post-Quantum Accounts (SIMD-0759)" section to the SIWS specification:
   - Wallets return `signatureType: 'ml-dsa-44'`, `schemeId: 0x01`, `bump: number`, `publicKey: Uint8Array (1312 B)`, and `signature: Uint8Array (2420 B)`.
   - Verifiers MUST check `!isOnEd25519Curve(addressBytes)`, verify `address === PDA("typed-signer", 0x01, sha256(publicKey), bump, SYSTEM_PROGRAM_ID)`, and verify FIPS 204 pure ML-DSA-44 with `ctx = addressBytes`.

---

## 3. `solana-foundation/anchor` (audited at `bcc23b3d`)

### Root Breakages
- **On-chain Rust programs require ZERO changes:** `lang/src/accounts/signer.rs:45-55` checks only `info.is_signer == true`.
- `ts/packages/anchor/src/utils/v1.ts:38,95-123` hardcodes `readonly version: 1` and round-trips through legacy `@solana/web3.js` `VersionedTransaction.deserialize()` with 64-byte `signatures: Uint8Array[]`, corrupting 3,734-byte ML-DSA-44 typed signatures.
- Downstream dApps calling `@solana/spl-token`'s `getAssociatedTokenAddress(mint, owner)` without `allowOwnerOffCurve = true` throw `TokenOwnerOffCurveError` for 100% of ML-DSA-44 wallets.

### Minimal Upstream Diff Proposal
1. Add `ts/packages/anchor/src/utils/v2.ts` (implemented in `packages/anchor-pq/src/utils/v2.ts`):
   - Direct SIMD-0759 `MessageV2` compiler (`0x82` prefix) and `TypedSignature` serializer (`0x00` 65 B / `0x01` 3,734 B) with zero legacy `web3.js` 64-byte signature round-trips.
   - `PqTransactionSigner` interface supporting mixed `MlDsa44Signer` and `Ed25519Signer` co-signing.
2. Extend `ts/packages/anchor/src/provider.ts` (`AnchorProvider`) with `sendV2` and `simulateV2` methods posting base64 TxV2 wire payloads directly via JSON-RPC.
3. Export `getAssociatedTokenAddressPQ` (or document `allowOwnerOffCurve = true` default in `ts/packages/anchor/src/utils/token.ts`) with optional ML-DSA-44 PDA validation.
