import { ml_dsa44 } from "@noble/post-quantum/ml-dsa";

/**
 * Strongly-typed FIPS 204 ML-DSA-44 wrapper over @noble/post-quantum/ml-dsa.
 * The runtime implementation supports optional seed in keygen and optional
 * FIPS 204 context string (ctx) in sign/verify, which 0.4.1 d.ts omits.
 */
interface NobleMlDsa44Runtime {
  keygen(seed?: Uint8Array): { publicKey: Uint8Array; secretKey: Uint8Array };
  sign(secretKey: Uint8Array, msg: Uint8Array, ctx?: Uint8Array, random?: Uint8Array): Uint8Array;
  verify(publicKey: Uint8Array, msg: Uint8Array, sig: Uint8Array, ctx?: Uint8Array): boolean;
}

const runtime = ml_dsa44 as unknown as NobleMlDsa44Runtime;

export function mlDsa44Keygen(seed?: Uint8Array): { publicKey: Uint8Array; secretKey: Uint8Array } {
  return runtime.keygen(seed);
}

export function mlDsa44Sign(
  secretKey: Uint8Array,
  message: Uint8Array,
  context?: Uint8Array,
  random?: Uint8Array
): Uint8Array {
  return runtime.sign(secretKey, message, context, random);
}

export function mlDsa44Verify(
  publicKey: Uint8Array,
  message: Uint8Array,
  signature: Uint8Array,
  context?: Uint8Array
): boolean {
  return runtime.verify(publicKey, message, signature, context);
}
