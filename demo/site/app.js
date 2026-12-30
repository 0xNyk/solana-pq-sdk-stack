// packages/wallet-standard-pq/src/constants.ts
var SIGNATURE_SCHEME_ED25519 = 0;
var SIGNATURE_SCHEME_ML_DSA_44 = 1;
var SIGNATURE_SCHEME_FN_DSA_512 = 2;
var SCHEME_ID_TO_NAME = {
  [SIGNATURE_SCHEME_ED25519]: "ed25519",
  [SIGNATURE_SCHEME_ML_DSA_44]: "ml-dsa-44",
  [SIGNATURE_SCHEME_FN_DSA_512]: "fn-dsa-512"
};
var ED25519_PUBLIC_KEY_BYTES = 32;
var ED25519_SIGNATURE_BYTES = 64;
var ED25519_TYPED_SLOT_BYTES = 1 + ED25519_SIGNATURE_BYTES;
var ML_DSA_44_PUBLIC_KEY_BYTES = 1312;
var ML_DSA_44_SIGNATURE_BYTES = 2420;
var ML_DSA_44_BUMP_BYTES = 1;
var ML_DSA_44_TYPED_SLOT_BYTES = 1 + ML_DSA_44_BUMP_BYTES + ML_DSA_44_PUBLIC_KEY_BYTES + ML_DSA_44_SIGNATURE_BYTES;
var FN_DSA_512_PUBLIC_KEY_BYTES = 897;
var FN_DSA_512_SIGNATURE_BYTES = 666;
var FN_DSA_512_TYPED_SLOT_BYTES = 1 + 1 + FN_DSA_512_PUBLIC_KEY_BYTES + FN_DSA_512_SIGNATURE_BYTES;
var SCHEME_WIRE_SPECS = {
  [SIGNATURE_SCHEME_ED25519]: {
    schemeId: SIGNATURE_SCHEME_ED25519,
    name: "ed25519",
    active: true,
    publicKeyBytes: ED25519_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: 0,
    inlineBumpBytes: 0,
    signatureBytes: ED25519_SIGNATURE_BYTES,
    dataBytes: ED25519_SIGNATURE_BYTES,
    prefixedSlotBytes: ED25519_TYPED_SLOT_BYTES
  },
  [SIGNATURE_SCHEME_ML_DSA_44]: {
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    name: "ml-dsa-44",
    active: true,
    publicKeyBytes: ML_DSA_44_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: ML_DSA_44_PUBLIC_KEY_BYTES,
    inlineBumpBytes: ML_DSA_44_BUMP_BYTES,
    signatureBytes: ML_DSA_44_SIGNATURE_BYTES,
    dataBytes: ML_DSA_44_BUMP_BYTES + ML_DSA_44_PUBLIC_KEY_BYTES + ML_DSA_44_SIGNATURE_BYTES,
    prefixedSlotBytes: ML_DSA_44_TYPED_SLOT_BYTES
  },
  [SIGNATURE_SCHEME_FN_DSA_512]: {
    schemeId: SIGNATURE_SCHEME_FN_DSA_512,
    name: "fn-dsa-512",
    active: false,
    publicKeyBytes: FN_DSA_512_PUBLIC_KEY_BYTES,
    inlinePublicKeyBytes: FN_DSA_512_PUBLIC_KEY_BYTES,
    inlineBumpBytes: 1,
    signatureBytes: FN_DSA_512_SIGNATURE_BYTES,
    dataBytes: 1 + FN_DSA_512_PUBLIC_KEY_BYTES + FN_DSA_512_SIGNATURE_BYTES,
    prefixedSlotBytes: FN_DSA_512_TYPED_SLOT_BYTES
  }
};
var MESSAGE_VERSION_PREFIX = 128;
var V1_MESSAGE_PREFIX = MESSAGE_VERSION_PREFIX | 1;
var V2_MESSAGE_PREFIX = MESSAGE_VERSION_PREFIX | 2;
var MAX_TX_V2_SIZE = 8192;
var MAX_TX_V2_SIGNATURES = 12;
var MAX_TX_V2_ACCOUNTS = 64;
var MAX_TX_V2_INSTRUCTIONS = 64;
var TX_V2_HEAP_SIZE_ALIGNMENT = 1024;
var CONFIG_MASK_PRIORITY_FEE = 3;
var CONFIG_MASK_COMPUTE_UNIT_LIMIT = 4;
var CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE = 8;
var CONFIG_MASK_HEAP_SIZE = 16;
var CONFIG_MASK_KNOWN_BITS = CONFIG_MASK_PRIORITY_FEE | CONFIG_MASK_COMPUTE_UNIT_LIMIT | CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE | CONFIG_MASK_HEAP_SIZE;
var TYPED_SIGNER_SEED = new TextEncoder().encode("typed-signer");
var PDA_MARKER = new TextEncoder().encode("ProgramDerivedAddress");
var SYSTEM_PROGRAM_ID_BYTES = new Uint8Array(32);
var SolanaSignTypedTransaction = "solana:signTypedTransaction";
var SolanaSignTypedMessage = "solana:signTypedMessage";
var SolanaSignIn = "solana:signIn";
var StandardConnect = "standard:connect";
var StandardDisconnect = "standard:disconnect";

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/_u64.js
var U32_MASK64 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
var _32n = /* @__PURE__ */ BigInt(32);
function fromBig(n, le = false) {
  if (le)
    return { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) };
  return { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
}
function split(lst, le = false) {
  const len = lst.length;
  let Ah = new Uint32Array(len);
  let Al = new Uint32Array(len);
  for (let i = 0; i < len; i++) {
    const { h, l } = fromBig(lst[i], le);
    [Ah[i], Al[i]] = [h, l];
  }
  return [Ah, Al];
}
var shrSH = (h, _l, s) => h >>> s;
var shrSL = (h, l, s) => h << 32 - s | l >>> s;
var rotrSH = (h, l, s) => h >>> s | l << 32 - s;
var rotrSL = (h, l, s) => h << 32 - s | l >>> s;
var rotrBH = (h, l, s) => h << 64 - s | l >>> s - 32;
var rotrBL = (h, l, s) => h >>> s - 32 | l << 64 - s;
var rotlSH = (h, l, s) => h << s | l >>> 32 - s;
var rotlSL = (h, l, s) => l << s | h >>> 32 - s;
var rotlBH = (h, l, s) => l << s - 32 | h >>> 64 - s;
var rotlBL = (h, l, s) => h << s - 32 | l >>> 64 - s;
function add(Ah, Al, Bh, Bl) {
  const l = (Al >>> 0) + (Bl >>> 0);
  return { h: Ah + Bh + (l / 2 ** 32 | 0) | 0, l: l | 0 };
}
var add3L = (Al, Bl, Cl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0);
var add3H = (low, Ah, Bh, Ch) => Ah + Bh + Ch + (low / 2 ** 32 | 0) | 0;
var add4L = (Al, Bl, Cl, Dl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0);
var add4H = (low, Ah, Bh, Ch, Dh) => Ah + Bh + Ch + Dh + (low / 2 ** 32 | 0) | 0;
var add5L = (Al, Bl, Cl, Dl, El) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0);
var add5H = (low, Ah, Bh, Ch, Dh, Eh) => Ah + Bh + Ch + Dh + Eh + (low / 2 ** 32 | 0) | 0;

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/crypto.js
var crypto2 = typeof globalThis === "object" && "crypto" in globalThis ? globalThis.crypto : void 0;

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function anumber(n) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("positive integer expected, got " + n);
}
function abytes(b, ...lengths) {
  if (!isBytes(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function aexists(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out, instance) {
  abytes(out);
  const min = instance.outputLen;
  if (out.length < min) {
    throw new Error("digestInto() expects output buffer of length at least " + min);
  }
}
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word, shift) {
  return word << 32 - shift | word >>> shift;
}
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
function byteSwap(word) {
  return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
}
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++) {
    arr[i] = byteSwap(arr[i]);
  }
  return arr;
}
var swap32IfBE = isLE ? (u) => u : byteSwap32;
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  abytes(bytes);
  if (hasHexBuiltin)
    return bytes.toHex();
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += hexes[bytes[i]];
  }
  return hex;
}
var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase16(ch) {
  if (ch >= asciis._0 && ch <= asciis._9)
    return ch - asciis._0;
  if (ch >= asciis.A && ch <= asciis.F)
    return ch - (asciis.A - 10);
  if (ch >= asciis.a && ch <= asciis.f)
    return ch - (asciis.a - 10);
  return;
}
function hexToBytes(hex) {
  if (typeof hex !== "string")
    throw new Error("hex string expected, got " + typeof hex);
  if (hasHexBuiltin)
    return Uint8Array.fromHex(hex);
  const hl = hex.length;
  const al = hl / 2;
  if (hl % 2)
    throw new Error("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase16(hex.charCodeAt(hi));
    const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex[hi] + hex[hi + 1];
      throw new Error('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function utf8ToBytes(str) {
  if (typeof str !== "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes(data) {
  if (typeof data === "string")
    data = utf8ToBytes(data);
  abytes(data);
  return data;
}
function concatBytes(...arrays) {
  let sum = 0;
  for (let i = 0; i < arrays.length; i++) {
    const a = arrays[i];
    abytes(a);
    sum += a.length;
  }
  const res = new Uint8Array(sum);
  for (let i = 0, pad = 0; i < arrays.length; i++) {
    const a = arrays[i];
    res.set(a, pad);
    pad += a.length;
  }
  return res;
}
var Hash = class {
};
function createHasher(hashCons) {
  const hashC = (msg) => hashCons().update(toBytes(msg)).digest();
  const tmp = hashCons();
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = () => hashCons();
  return hashC;
}
function createXOFer(hashCons) {
  const hashC = (msg, opts) => hashCons(opts).update(toBytes(msg)).digest();
  const tmp = hashCons({});
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = (opts) => hashCons(opts);
  return hashC;
}
function randomBytes(bytesLength = 32) {
  if (crypto2 && typeof crypto2.getRandomValues === "function") {
    return crypto2.getRandomValues(new Uint8Array(bytesLength));
  }
  if (crypto2 && typeof crypto2.randomBytes === "function") {
    return Uint8Array.from(crypto2.randomBytes(bytesLength));
  }
  throw new Error("crypto.getRandomValues must be defined");
}

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/sha3.js
var _0n = BigInt(0);
var _1n = BigInt(1);
var _2n = BigInt(2);
var _7n = BigInt(7);
var _256n = BigInt(256);
var _0x71n = BigInt(113);
var SHA3_PI = [];
var SHA3_ROTL = [];
var _SHA3_IOTA = [];
for (let round = 0, R = _1n, x = 1, y = 0; round < 24; round++) {
  [x, y] = [y, (2 * x + 3 * y) % 5];
  SHA3_PI.push(2 * (5 * y + x));
  SHA3_ROTL.push((round + 1) * (round + 2) / 2 % 64);
  let t = _0n;
  for (let j = 0; j < 7; j++) {
    R = (R << _1n ^ (R >> _7n) * _0x71n) % _256n;
    if (R & _2n)
      t ^= _1n << (_1n << /* @__PURE__ */ BigInt(j)) - _1n;
  }
  _SHA3_IOTA.push(t);
}
var IOTAS = split(_SHA3_IOTA, true);
var SHA3_IOTA_H = IOTAS[0];
var SHA3_IOTA_L = IOTAS[1];
var rotlH = (h, l, s) => s > 32 ? rotlBH(h, l, s) : rotlSH(h, l, s);
var rotlL = (h, l, s) => s > 32 ? rotlBL(h, l, s) : rotlSL(h, l, s);
function keccakP(s, rounds = 24) {
  const B = new Uint32Array(5 * 2);
  for (let round = 24 - rounds; round < 24; round++) {
    for (let x = 0; x < 10; x++)
      B[x] = s[x] ^ s[x + 10] ^ s[x + 20] ^ s[x + 30] ^ s[x + 40];
    for (let x = 0; x < 10; x += 2) {
      const idx1 = (x + 8) % 10;
      const idx0 = (x + 2) % 10;
      const B0 = B[idx0];
      const B1 = B[idx0 + 1];
      const Th = rotlH(B0, B1, 1) ^ B[idx1];
      const Tl = rotlL(B0, B1, 1) ^ B[idx1 + 1];
      for (let y = 0; y < 50; y += 10) {
        s[x + y] ^= Th;
        s[x + y + 1] ^= Tl;
      }
    }
    let curH = s[2];
    let curL = s[3];
    for (let t = 0; t < 24; t++) {
      const shift = SHA3_ROTL[t];
      const Th = rotlH(curH, curL, shift);
      const Tl = rotlL(curH, curL, shift);
      const PI = SHA3_PI[t];
      curH = s[PI];
      curL = s[PI + 1];
      s[PI] = Th;
      s[PI + 1] = Tl;
    }
    for (let y = 0; y < 50; y += 10) {
      for (let x = 0; x < 10; x++)
        B[x] = s[y + x];
      for (let x = 0; x < 10; x++)
        s[y + x] ^= ~B[(x + 2) % 10] & B[(x + 4) % 10];
    }
    s[0] ^= SHA3_IOTA_H[round];
    s[1] ^= SHA3_IOTA_L[round];
  }
  clean(B);
}
var Keccak = class _Keccak extends Hash {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(blockLen, suffix, outputLen, enableXOF = false, rounds = 24) {
    super();
    this.pos = 0;
    this.posOut = 0;
    this.finished = false;
    this.destroyed = false;
    this.enableXOF = false;
    this.blockLen = blockLen;
    this.suffix = suffix;
    this.outputLen = outputLen;
    this.enableXOF = enableXOF;
    this.rounds = rounds;
    anumber(outputLen);
    if (!(0 < blockLen && blockLen < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200);
    this.state32 = u32(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    swap32IfBE(this.state32);
    keccakP(this.state32, this.rounds);
    swap32IfBE(this.state32);
    this.posOut = 0;
    this.pos = 0;
  }
  update(data) {
    aexists(this);
    data = toBytes(data);
    abytes(data);
    const { blockLen, state } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      for (let i = 0; i < take; i++)
        state[this.pos++] ^= data[pos++];
      if (this.pos === blockLen)
        this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = true;
    const { state, suffix, pos, blockLen } = this;
    state[pos] ^= suffix;
    if ((suffix & 128) !== 0 && pos === blockLen - 1)
      this.keccak();
    state[blockLen - 1] ^= 128;
    this.keccak();
  }
  writeInto(out) {
    aexists(this, false);
    abytes(out);
    this.finish();
    const bufferOut = this.state;
    const { blockLen } = this;
    for (let pos = 0, len = out.length; pos < len; ) {
      if (this.posOut >= blockLen)
        this.keccak();
      const take = Math.min(blockLen - this.posOut, len - pos);
      out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
      this.posOut += take;
      pos += take;
    }
    return out;
  }
  xofInto(out) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(out);
  }
  xof(bytes) {
    anumber(bytes);
    return this.xofInto(new Uint8Array(bytes));
  }
  digestInto(out) {
    aoutput(out, this);
    if (this.finished)
      throw new Error("digest() was already called");
    this.writeInto(out);
    this.destroy();
    return out;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = true;
    clean(this.state);
  }
  _cloneInto(to) {
    const { blockLen, suffix, outputLen, rounds, enableXOF } = this;
    to || (to = new _Keccak(blockLen, suffix, outputLen, enableXOF, rounds));
    to.state32.set(this.state32);
    to.pos = this.pos;
    to.posOut = this.posOut;
    to.finished = this.finished;
    to.rounds = rounds;
    to.suffix = suffix;
    to.outputLen = outputLen;
    to.enableXOF = enableXOF;
    to.destroyed = this.destroyed;
    return to;
  }
};
var gen = (suffix, blockLen, outputLen) => createHasher(() => new Keccak(blockLen, suffix, outputLen));
var sha3_224 = /* @__PURE__ */ (() => gen(6, 144, 224 / 8))();
var sha3_256 = /* @__PURE__ */ (() => gen(6, 136, 256 / 8))();
var sha3_384 = /* @__PURE__ */ (() => gen(6, 104, 384 / 8))();
var sha3_512 = /* @__PURE__ */ (() => gen(6, 72, 512 / 8))();
var genShake = (suffix, blockLen, outputLen) => createXOFer((opts = {}) => new Keccak(blockLen, suffix, opts.dkLen === void 0 ? outputLen : opts.dkLen, true));
var shake128 = /* @__PURE__ */ (() => genShake(31, 168, 128 / 8))();
var shake256 = /* @__PURE__ */ (() => genShake(31, 136, 256 / 8))();

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/_md.js
function setBigUint64(view, byteOffset, value, isLE3) {
  if (typeof view.setBigUint64 === "function")
    return view.setBigUint64(byteOffset, value, isLE3);
  const _32n3 = BigInt(32);
  const _u32_max = BigInt(4294967295);
  const wh = Number(value >> _32n3 & _u32_max);
  const wl = Number(value & _u32_max);
  const h = isLE3 ? 4 : 0;
  const l = isLE3 ? 0 : 4;
  view.setUint32(byteOffset + h, wh, isLE3);
  view.setUint32(byteOffset + l, wl, isLE3);
}
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD = class extends Hash {
  constructor(blockLen, outputLen, padOffset, isLE3) {
    super();
    this.finished = false;
    this.length = 0;
    this.pos = 0;
    this.destroyed = false;
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE3;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    data = toBytes(data);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE3 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE3);
    this.process(view, 0);
    const oview = createView(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE3);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to || (to = new this.constructor());
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);
var SHA224_IV = /* @__PURE__ */ Uint32Array.from([
  3238371032,
  914150663,
  812702999,
  4144912697,
  4290775857,
  1750603025,
  1694076839,
  3204075428
]);
var SHA384_IV = /* @__PURE__ */ Uint32Array.from([
  3418070365,
  3238371032,
  1654270250,
  914150663,
  2438529370,
  812702999,
  355462360,
  4144912697,
  1731405415,
  4290775857,
  2394180231,
  1750603025,
  3675008525,
  1694076839,
  1203062813,
  3204075428
]);
var SHA512_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  4089235720,
  3144134277,
  2227873595,
  1013904242,
  4271175723,
  2773480762,
  1595750129,
  1359893119,
  2917565137,
  2600822924,
  725511199,
  528734635,
  4215389547,
  1541459225,
  327033209
]);

// node_modules/.pnpm/@noble+hashes@1.8.0/node_modules/@noble/hashes/esm/sha2.js
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA256 = class extends HashMD {
  constructor(outputLen = 32) {
    super(64, outputLen, 8, false);
    this.A = SHA256_IV[0] | 0;
    this.B = SHA256_IV[1] | 0;
    this.C = SHA256_IV[2] | 0;
    this.D = SHA256_IV[3] | 0;
    this.E = SHA256_IV[4] | 0;
    this.F = SHA256_IV[5] | 0;
    this.G = SHA256_IV[6] | 0;
    this.H = SHA256_IV[7] | 0;
  }
  get() {
    const { A, B, C, D: D2, E, F: F2, G, H } = this;
    return [A, B, C, D2, E, F2, G, H];
  }
  // prettier-ignore
  set(A, B, C, D2, E, F2, G, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D2 | 0;
    this.E = E | 0;
    this.F = F2 | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D: D2, E, F: F2, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F2, G) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B, C) | 0;
      H = G;
      G = F2;
      F2 = E;
      E = D2 + T1 | 0;
      D2 = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D2 = D2 + this.D | 0;
    E = E + this.E | 0;
    F2 = F2 + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D2, E, F2, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
};
var SHA224 = class extends SHA256 {
  constructor() {
    super(28);
    this.A = SHA224_IV[0] | 0;
    this.B = SHA224_IV[1] | 0;
    this.C = SHA224_IV[2] | 0;
    this.D = SHA224_IV[3] | 0;
    this.E = SHA224_IV[4] | 0;
    this.F = SHA224_IV[5] | 0;
    this.G = SHA224_IV[6] | 0;
    this.H = SHA224_IV[7] | 0;
  }
};
var K512 = /* @__PURE__ */ (() => split([
  "0x428a2f98d728ae22",
  "0x7137449123ef65cd",
  "0xb5c0fbcfec4d3b2f",
  "0xe9b5dba58189dbbc",
  "0x3956c25bf348b538",
  "0x59f111f1b605d019",
  "0x923f82a4af194f9b",
  "0xab1c5ed5da6d8118",
  "0xd807aa98a3030242",
  "0x12835b0145706fbe",
  "0x243185be4ee4b28c",
  "0x550c7dc3d5ffb4e2",
  "0x72be5d74f27b896f",
  "0x80deb1fe3b1696b1",
  "0x9bdc06a725c71235",
  "0xc19bf174cf692694",
  "0xe49b69c19ef14ad2",
  "0xefbe4786384f25e3",
  "0x0fc19dc68b8cd5b5",
  "0x240ca1cc77ac9c65",
  "0x2de92c6f592b0275",
  "0x4a7484aa6ea6e483",
  "0x5cb0a9dcbd41fbd4",
  "0x76f988da831153b5",
  "0x983e5152ee66dfab",
  "0xa831c66d2db43210",
  "0xb00327c898fb213f",
  "0xbf597fc7beef0ee4",
  "0xc6e00bf33da88fc2",
  "0xd5a79147930aa725",
  "0x06ca6351e003826f",
  "0x142929670a0e6e70",
  "0x27b70a8546d22ffc",
  "0x2e1b21385c26c926",
  "0x4d2c6dfc5ac42aed",
  "0x53380d139d95b3df",
  "0x650a73548baf63de",
  "0x766a0abb3c77b2a8",
  "0x81c2c92e47edaee6",
  "0x92722c851482353b",
  "0xa2bfe8a14cf10364",
  "0xa81a664bbc423001",
  "0xc24b8b70d0f89791",
  "0xc76c51a30654be30",
  "0xd192e819d6ef5218",
  "0xd69906245565a910",
  "0xf40e35855771202a",
  "0x106aa07032bbd1b8",
  "0x19a4c116b8d2d0c8",
  "0x1e376c085141ab53",
  "0x2748774cdf8eeb99",
  "0x34b0bcb5e19b48a8",
  "0x391c0cb3c5c95a63",
  "0x4ed8aa4ae3418acb",
  "0x5b9cca4f7763e373",
  "0x682e6ff3d6b2b8a3",
  "0x748f82ee5defb2fc",
  "0x78a5636f43172f60",
  "0x84c87814a1f0ab72",
  "0x8cc702081a6439ec",
  "0x90befffa23631e28",
  "0xa4506cebde82bde9",
  "0xbef9a3f7b2c67915",
  "0xc67178f2e372532b",
  "0xca273eceea26619c",
  "0xd186b8c721c0c207",
  "0xeada7dd6cde0eb1e",
  "0xf57d4f7fee6ed178",
  "0x06f067aa72176fba",
  "0x0a637dc5a2c898a6",
  "0x113f9804bef90dae",
  "0x1b710b35131c471b",
  "0x28db77f523047d84",
  "0x32caab7b40c72493",
  "0x3c9ebe0a15c9bebc",
  "0x431d67c49c100d4c",
  "0x4cc5d4becb3e42b6",
  "0x597f299cfc657e2a",
  "0x5fcb6fab3ad6faec",
  "0x6c44198c4a475817"
].map((n) => BigInt(n))))();
var SHA512_Kh = /* @__PURE__ */ (() => K512[0])();
var SHA512_Kl = /* @__PURE__ */ (() => K512[1])();
var SHA512_W_H = /* @__PURE__ */ new Uint32Array(80);
var SHA512_W_L = /* @__PURE__ */ new Uint32Array(80);
var SHA512 = class extends HashMD {
  constructor(outputLen = 64) {
    super(128, outputLen, 16, false);
    this.Ah = SHA512_IV[0] | 0;
    this.Al = SHA512_IV[1] | 0;
    this.Bh = SHA512_IV[2] | 0;
    this.Bl = SHA512_IV[3] | 0;
    this.Ch = SHA512_IV[4] | 0;
    this.Cl = SHA512_IV[5] | 0;
    this.Dh = SHA512_IV[6] | 0;
    this.Dl = SHA512_IV[7] | 0;
    this.Eh = SHA512_IV[8] | 0;
    this.El = SHA512_IV[9] | 0;
    this.Fh = SHA512_IV[10] | 0;
    this.Fl = SHA512_IV[11] | 0;
    this.Gh = SHA512_IV[12] | 0;
    this.Gl = SHA512_IV[13] | 0;
    this.Hh = SHA512_IV[14] | 0;
    this.Hl = SHA512_IV[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    return [Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl];
  }
  // prettier-ignore
  set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl) {
    this.Ah = Ah | 0;
    this.Al = Al | 0;
    this.Bh = Bh | 0;
    this.Bl = Bl | 0;
    this.Ch = Ch | 0;
    this.Cl = Cl | 0;
    this.Dh = Dh | 0;
    this.Dl = Dl | 0;
    this.Eh = Eh | 0;
    this.El = El | 0;
    this.Fh = Fh | 0;
    this.Fl = Fl | 0;
    this.Gh = Gh | 0;
    this.Gl = Gl | 0;
    this.Hh = Hh | 0;
    this.Hl = Hl | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4) {
      SHA512_W_H[i] = view.getUint32(offset);
      SHA512_W_L[i] = view.getUint32(offset += 4);
    }
    for (let i = 16; i < 80; i++) {
      const W15h = SHA512_W_H[i - 15] | 0;
      const W15l = SHA512_W_L[i - 15] | 0;
      const s0h = rotrSH(W15h, W15l, 1) ^ rotrSH(W15h, W15l, 8) ^ shrSH(W15h, W15l, 7);
      const s0l = rotrSL(W15h, W15l, 1) ^ rotrSL(W15h, W15l, 8) ^ shrSL(W15h, W15l, 7);
      const W2h = SHA512_W_H[i - 2] | 0;
      const W2l = SHA512_W_L[i - 2] | 0;
      const s1h = rotrSH(W2h, W2l, 19) ^ rotrBH(W2h, W2l, 61) ^ shrSH(W2h, W2l, 6);
      const s1l = rotrSL(W2h, W2l, 19) ^ rotrBL(W2h, W2l, 61) ^ shrSL(W2h, W2l, 6);
      const SUMl = add4L(s0l, s1l, SHA512_W_L[i - 7], SHA512_W_L[i - 16]);
      const SUMh = add4H(SUMl, s0h, s1h, SHA512_W_H[i - 7], SHA512_W_H[i - 16]);
      SHA512_W_H[i] = SUMh | 0;
      SHA512_W_L[i] = SUMl | 0;
    }
    let { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
    for (let i = 0; i < 80; i++) {
      const sigma1h = rotrSH(Eh, El, 14) ^ rotrSH(Eh, El, 18) ^ rotrBH(Eh, El, 41);
      const sigma1l = rotrSL(Eh, El, 14) ^ rotrSL(Eh, El, 18) ^ rotrBL(Eh, El, 41);
      const CHIh = Eh & Fh ^ ~Eh & Gh;
      const CHIl = El & Fl ^ ~El & Gl;
      const T1ll = add5L(Hl, sigma1l, CHIl, SHA512_Kl[i], SHA512_W_L[i]);
      const T1h = add5H(T1ll, Hh, sigma1h, CHIh, SHA512_Kh[i], SHA512_W_H[i]);
      const T1l = T1ll | 0;
      const sigma0h = rotrSH(Ah, Al, 28) ^ rotrBH(Ah, Al, 34) ^ rotrBH(Ah, Al, 39);
      const sigma0l = rotrSL(Ah, Al, 28) ^ rotrBL(Ah, Al, 34) ^ rotrBL(Ah, Al, 39);
      const MAJh = Ah & Bh ^ Ah & Ch ^ Bh & Ch;
      const MAJl = Al & Bl ^ Al & Cl ^ Bl & Cl;
      Hh = Gh | 0;
      Hl = Gl | 0;
      Gh = Fh | 0;
      Gl = Fl | 0;
      Fh = Eh | 0;
      Fl = El | 0;
      ({ h: Eh, l: El } = add(Dh | 0, Dl | 0, T1h | 0, T1l | 0));
      Dh = Ch | 0;
      Dl = Cl | 0;
      Ch = Bh | 0;
      Cl = Bl | 0;
      Bh = Ah | 0;
      Bl = Al | 0;
      const All = add3L(T1l, sigma0l, MAJl);
      Ah = add3H(All, T1h, sigma0h, MAJh);
      Al = All | 0;
    }
    ({ h: Ah, l: Al } = add(this.Ah | 0, this.Al | 0, Ah | 0, Al | 0));
    ({ h: Bh, l: Bl } = add(this.Bh | 0, this.Bl | 0, Bh | 0, Bl | 0));
    ({ h: Ch, l: Cl } = add(this.Ch | 0, this.Cl | 0, Ch | 0, Cl | 0));
    ({ h: Dh, l: Dl } = add(this.Dh | 0, this.Dl | 0, Dh | 0, Dl | 0));
    ({ h: Eh, l: El } = add(this.Eh | 0, this.El | 0, Eh | 0, El | 0));
    ({ h: Fh, l: Fl } = add(this.Fh | 0, this.Fl | 0, Fh | 0, Fl | 0));
    ({ h: Gh, l: Gl } = add(this.Gh | 0, this.Gl | 0, Gh | 0, Gl | 0));
    ({ h: Hh, l: Hl } = add(this.Hh | 0, this.Hl | 0, Hh | 0, Hl | 0));
    this.set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl);
  }
  roundClean() {
    clean(SHA512_W_H, SHA512_W_L);
  }
  destroy() {
    clean(this.buffer);
    this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
var SHA384 = class extends SHA512 {
  constructor() {
    super(48);
    this.Ah = SHA384_IV[0] | 0;
    this.Al = SHA384_IV[1] | 0;
    this.Bh = SHA384_IV[2] | 0;
    this.Bl = SHA384_IV[3] | 0;
    this.Ch = SHA384_IV[4] | 0;
    this.Cl = SHA384_IV[5] | 0;
    this.Dh = SHA384_IV[6] | 0;
    this.Dl = SHA384_IV[7] | 0;
    this.Eh = SHA384_IV[8] | 0;
    this.El = SHA384_IV[9] | 0;
    this.Fh = SHA384_IV[10] | 0;
    this.Fl = SHA384_IV[11] | 0;
    this.Gh = SHA384_IV[12] | 0;
    this.Gl = SHA384_IV[13] | 0;
    this.Hh = SHA384_IV[14] | 0;
    this.Hl = SHA384_IV[15] | 0;
  }
};
var T224_IV = /* @__PURE__ */ Uint32Array.from([
  2352822216,
  424955298,
  1944164710,
  2312950998,
  502970286,
  855612546,
  1738396948,
  1479516111,
  258812777,
  2077511080,
  2011393907,
  79989058,
  1067287976,
  1780299464,
  286451373,
  2446758561
]);
var T256_IV = /* @__PURE__ */ Uint32Array.from([
  573645204,
  4230739756,
  2673172387,
  3360449730,
  596883563,
  1867755857,
  2520282905,
  1497426621,
  2519219938,
  2827943907,
  3193839141,
  1401305490,
  721525244,
  746961066,
  246885852,
  2177182882
]);
var SHA512_224 = class extends SHA512 {
  constructor() {
    super(28);
    this.Ah = T224_IV[0] | 0;
    this.Al = T224_IV[1] | 0;
    this.Bh = T224_IV[2] | 0;
    this.Bl = T224_IV[3] | 0;
    this.Ch = T224_IV[4] | 0;
    this.Cl = T224_IV[5] | 0;
    this.Dh = T224_IV[6] | 0;
    this.Dl = T224_IV[7] | 0;
    this.Eh = T224_IV[8] | 0;
    this.El = T224_IV[9] | 0;
    this.Fh = T224_IV[10] | 0;
    this.Fl = T224_IV[11] | 0;
    this.Gh = T224_IV[12] | 0;
    this.Gl = T224_IV[13] | 0;
    this.Hh = T224_IV[14] | 0;
    this.Hl = T224_IV[15] | 0;
  }
};
var SHA512_256 = class extends SHA512 {
  constructor() {
    super(32);
    this.Ah = T256_IV[0] | 0;
    this.Al = T256_IV[1] | 0;
    this.Bh = T256_IV[2] | 0;
    this.Bl = T256_IV[3] | 0;
    this.Ch = T256_IV[4] | 0;
    this.Cl = T256_IV[5] | 0;
    this.Dh = T256_IV[6] | 0;
    this.Dl = T256_IV[7] | 0;
    this.Eh = T256_IV[8] | 0;
    this.El = T256_IV[9] | 0;
    this.Fh = T256_IV[10] | 0;
    this.Fl = T256_IV[11] | 0;
    this.Gh = T256_IV[12] | 0;
    this.Gl = T256_IV[13] | 0;
    this.Hh = T256_IV[14] | 0;
    this.Hl = T256_IV[15] | 0;
  }
};
var sha256 = /* @__PURE__ */ createHasher(() => new SHA256());
var sha224 = /* @__PURE__ */ createHasher(() => new SHA224());
var sha512 = /* @__PURE__ */ createHasher(() => new SHA512());
var sha384 = /* @__PURE__ */ createHasher(() => new SHA384());
var sha512_256 = /* @__PURE__ */ createHasher(() => new SHA512_256());
var sha512_224 = /* @__PURE__ */ createHasher(() => new SHA512_224());

// node_modules/.pnpm/@noble+post-quantum@0.4.1/node_modules/@noble/post-quantum/esm/utils.js
var ensureBytes = abytes;
var randomBytes2 = randomBytes;
function equalBytes(a, b) {
  if (a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++)
    diff |= a[i] ^ b[i];
  return diff === 0;
}
function splitCoder(...lengths) {
  const getLength = (c) => typeof c === "number" ? c : c.bytesLen;
  const bytesLen = lengths.reduce((sum, a) => sum + getLength(a), 0);
  return {
    bytesLen,
    encode: (bufs) => {
      const res = new Uint8Array(bytesLen);
      for (let i = 0, pos = 0; i < lengths.length; i++) {
        const c = lengths[i];
        const l = getLength(c);
        const b = typeof c === "number" ? bufs[i] : c.encode(bufs[i]);
        ensureBytes(b, l);
        res.set(b, pos);
        if (typeof c !== "number")
          b.fill(0);
        pos += l;
      }
      return res;
    },
    decode: (buf) => {
      ensureBytes(buf, bytesLen);
      const res = [];
      for (const c of lengths) {
        const l = getLength(c);
        const b = buf.subarray(0, l);
        res.push(typeof c === "number" ? b : c.decode(b));
        buf = buf.subarray(l);
      }
      return res;
    }
  };
}
function vecCoder(c, vecLen) {
  const bytesLen = vecLen * c.bytesLen;
  return {
    bytesLen,
    encode: (u) => {
      if (u.length !== vecLen)
        throw new Error(`vecCoder.encode: wrong length=${u.length}. Expected: ${vecLen}`);
      const res = new Uint8Array(bytesLen);
      for (let i = 0, pos = 0; i < u.length; i++) {
        const b = c.encode(u[i]);
        res.set(b, pos);
        b.fill(0);
        pos += b.length;
      }
      return res;
    },
    decode: (a) => {
      ensureBytes(a, bytesLen);
      const r = [];
      for (let i = 0; i < a.length; i += c.bytesLen)
        r.push(c.decode(a.subarray(i, i + c.bytesLen)));
      return r;
    }
  };
}
function cleanBytes(...list) {
  for (const t of list) {
    if (Array.isArray(t))
      for (const b of t)
        b.fill(0);
    else
      t.fill(0);
  }
}
function getMask(bits) {
  return (1 << bits) - 1;
}
var EMPTY = new Uint8Array(0);
function getMessage(msg, ctx = EMPTY) {
  ensureBytes(msg);
  ensureBytes(ctx);
  if (ctx.length > 255)
    throw new Error("context should be less than 255 bytes");
  return concatBytes(new Uint8Array([0, ctx.length]), ctx, msg);
}
var HASHES = {
  "SHA2-256": { oid: hexToBytes("0609608648016503040201"), hash: sha256 },
  "SHA2-384": { oid: hexToBytes("0609608648016503040202"), hash: sha384 },
  "SHA2-512": { oid: hexToBytes("0609608648016503040203"), hash: sha512 },
  "SHA2-224": { oid: hexToBytes("0609608648016503040204"), hash: sha224 },
  "SHA2-512/224": { oid: hexToBytes("0609608648016503040205"), hash: sha512_224 },
  "SHA2-512/256": { oid: hexToBytes("0609608648016503040206"), hash: sha512_256 },
  "SHA3-224": { oid: hexToBytes("0609608648016503040207"), hash: sha3_224 },
  "SHA3-256": { oid: hexToBytes("0609608648016503040208"), hash: sha3_256 },
  "SHA3-384": { oid: hexToBytes("0609608648016503040209"), hash: sha3_384 },
  "SHA3-512": { oid: hexToBytes("060960864801650304020A"), hash: sha3_512 },
  "SHAKE-128": {
    oid: hexToBytes("060960864801650304020B"),
    hash: (msg) => shake128(msg, { dkLen: 32 })
  },
  "SHAKE-256": {
    oid: hexToBytes("060960864801650304020C"),
    hash: (msg) => shake256(msg, { dkLen: 64 })
  }
};
function getMessagePrehash(hashName, msg, ctx = EMPTY) {
  ensureBytes(msg);
  ensureBytes(ctx);
  if (ctx.length > 255)
    throw new Error("context should be less than 255 bytes");
  if (!HASHES[hashName])
    throw new Error("unknown hash: " + hashName);
  const { oid, hash } = HASHES[hashName];
  const hashed = hash(msg);
  return concatBytes(new Uint8Array([1, ctx.length]), ctx, oid, hashed);
}

// node_modules/.pnpm/@noble+post-quantum@0.4.1/node_modules/@noble/post-quantum/esm/_crystals.js
function bitReversal(n, bits = 8) {
  const padded = n.toString(2).padStart(8, "0");
  const sliced = padded.slice(-bits).padStart(7, "0");
  const revrsd = sliced.split("").reverse().join("");
  return Number.parseInt(revrsd, 2);
}
var genCrystals = (opts) => {
  const { newPoly: newPoly2, N: N2, Q: Q2, F: F2, ROOT_OF_UNITY: ROOT_OF_UNITY2, brvBits, isKyber } = opts;
  const mod3 = (a, modulo = Q2) => {
    const result = a % modulo | 0;
    return (result >= 0 ? result | 0 : modulo + result | 0) | 0;
  };
  const smod2 = (a, modulo = Q2) => {
    const r = mod3(a, modulo) | 0;
    return (r > modulo >> 1 ? r - modulo | 0 : r) | 0;
  };
  function getZettas() {
    const out = newPoly2(N2);
    for (let i = 0; i < N2; i++) {
      const b = bitReversal(i, brvBits);
      const p = BigInt(ROOT_OF_UNITY2) ** BigInt(b) % BigInt(Q2);
      out[i] = Number(p) | 0;
    }
    return out;
  }
  const nttZetas = getZettas();
  const LEN1 = isKyber ? 128 : N2;
  const LEN2 = isKyber ? 1 : 0;
  const NTT2 = {
    encode: (r) => {
      for (let k = 1, len = 128; len > LEN2; len >>= 1) {
        for (let start = 0; start < N2; start += 2 * len) {
          const zeta = nttZetas[k++];
          for (let j = start; j < start + len; j++) {
            const t = mod3(zeta * r[j + len]);
            r[j + len] = mod3(r[j] - t) | 0;
            r[j] = mod3(r[j] + t) | 0;
          }
        }
      }
      return r;
    },
    decode: (r) => {
      for (let k = LEN1 - 1, len = 1 + LEN2; len < LEN1 + LEN2; len <<= 1) {
        for (let start = 0; start < N2; start += 2 * len) {
          const zeta = nttZetas[k--];
          for (let j = start; j < start + len; j++) {
            const t = r[j];
            r[j] = mod3(t + r[j + len]);
            r[j + len] = mod3(zeta * (r[j + len] - t));
          }
        }
      }
      for (let i = 0; i < r.length; i++)
        r[i] = mod3(F2 * r[i]);
      return r;
    }
  };
  const bitsCoder2 = (d, c) => {
    const mask = getMask(d);
    const bytesLen = d * (N2 / 8);
    return {
      bytesLen,
      encode: (poly) => {
        const r = new Uint8Array(bytesLen);
        for (let i = 0, buf = 0, bufLen = 0, pos = 0; i < poly.length; i++) {
          buf |= (c.encode(poly[i]) & mask) << bufLen;
          bufLen += d;
          for (; bufLen >= 8; bufLen -= 8, buf >>= 8)
            r[pos++] = buf & getMask(bufLen);
        }
        return r;
      },
      decode: (bytes) => {
        const r = newPoly2(N2);
        for (let i = 0, buf = 0, bufLen = 0, pos = 0; i < bytes.length; i++) {
          buf |= bytes[i] << bufLen;
          bufLen += 8;
          for (; bufLen >= d; bufLen -= d, buf >>= d)
            r[pos++] = c.decode(buf & mask);
        }
        return r;
      }
    };
  };
  return { mod: mod3, smod: smod2, nttZetas, NTT: NTT2, bitsCoder: bitsCoder2 };
};
var createXofShake = (shake) => (seed, blockLen) => {
  if (!blockLen)
    blockLen = shake.blockLen;
  const _seed = new Uint8Array(seed.length + 2);
  _seed.set(seed);
  const seedLen = seed.length;
  const buf = new Uint8Array(blockLen);
  let h = shake.create({});
  let calls = 0;
  let xofs = 0;
  return {
    stats: () => ({ calls, xofs }),
    get: (x, y) => {
      _seed[seedLen + 0] = x;
      _seed[seedLen + 1] = y;
      h.destroy();
      h = shake.create({}).update(_seed);
      calls++;
      return () => {
        xofs++;
        return h.xofInto(buf);
      };
    },
    clean: () => {
      h.destroy();
      buf.fill(0);
      _seed.fill(0);
    }
  };
};
var XOF128 = /* @__PURE__ */ createXofShake(shake128);
var XOF256 = /* @__PURE__ */ createXofShake(shake256);

// node_modules/.pnpm/@noble+post-quantum@0.4.1/node_modules/@noble/post-quantum/esm/ml-dsa.js
var N = 256;
var Q = 8380417;
var ROOT_OF_UNITY = 1753;
var F = 8347681;
var D = 13;
var GAMMA2_1 = Math.floor((Q - 1) / 88) | 0;
var GAMMA2_2 = Math.floor((Q - 1) / 32) | 0;
var PARAMS = {
  2: { K: 4, L: 4, D, GAMMA1: 2 ** 17, GAMMA2: GAMMA2_1, TAU: 39, ETA: 2, OMEGA: 80 },
  3: { K: 6, L: 5, D, GAMMA1: 2 ** 19, GAMMA2: GAMMA2_2, TAU: 49, ETA: 4, OMEGA: 55 },
  5: { K: 8, L: 7, D, GAMMA1: 2 ** 19, GAMMA2: GAMMA2_2, TAU: 60, ETA: 2, OMEGA: 75 }
};
var newPoly = (n) => new Int32Array(n);
var { mod, smod, NTT, bitsCoder } = genCrystals({
  N,
  Q,
  F,
  ROOT_OF_UNITY,
  newPoly,
  isKyber: false,
  brvBits: 8
});
var id = (n) => n;
var polyCoder = (d, compress2 = id, verify = id) => bitsCoder(d, {
  encode: (i) => compress2(verify(i)),
  decode: (i) => verify(compress2(i))
});
var polyAdd = (a, b) => {
  for (let i = 0; i < a.length; i++)
    a[i] = mod(a[i] + b[i]);
  return a;
};
var polySub = (a, b) => {
  for (let i = 0; i < a.length; i++)
    a[i] = mod(a[i] - b[i]);
  return a;
};
var polyShiftl = (p) => {
  for (let i = 0; i < N; i++)
    p[i] <<= D;
  return p;
};
var polyChknorm = (p, B) => {
  for (let i = 0; i < N; i++)
    if (Math.abs(smod(p[i])) >= B)
      return true;
  return false;
};
var MultiplyNTTs = (a, b) => {
  const c = newPoly(N);
  for (let i = 0; i < a.length; i++)
    c[i] = mod(a[i] * b[i]);
  return c;
};
function RejNTTPoly(xof) {
  const r = newPoly(N);
  for (let j = 0; j < N; ) {
    const b = xof();
    if (b.length % 3)
      throw new Error("RejNTTPoly: unaligned block");
    for (let i = 0; j < N && i <= b.length - 3; i += 3) {
      const t = (b[i + 0] | b[i + 1] << 8 | b[i + 2] << 16) & 8388607;
      if (t < Q)
        r[j++] = t;
    }
  }
  return r;
}
function getDilithium(opts) {
  const { K, L, GAMMA1, GAMMA2, TAU, ETA, OMEGA } = opts;
  const { CRH_BYTES, TR_BYTES, C_TILDE_BYTES, XOF128: XOF1282, XOF256: XOF2562 } = opts;
  if (![2, 4].includes(ETA))
    throw new Error("Wrong ETA");
  if (![1 << 17, 1 << 19].includes(GAMMA1))
    throw new Error("Wrong GAMMA1");
  if (![GAMMA2_1, GAMMA2_2].includes(GAMMA2))
    throw new Error("Wrong GAMMA2");
  const BETA = TAU * ETA;
  const decompose = (r) => {
    const rPlus = mod(r);
    const r0 = smod(rPlus, 2 * GAMMA2) | 0;
    if (rPlus - r0 === Q - 1)
      return { r1: 0 | 0, r0: r0 - 1 | 0 };
    const r1 = Math.floor((rPlus - r0) / (2 * GAMMA2)) | 0;
    return { r1, r0 };
  };
  const HighBits = (r) => decompose(r).r1;
  const LowBits = (r) => decompose(r).r0;
  const MakeHint = (z, r) => {
    const res0 = z <= GAMMA2 || z > Q - GAMMA2 || z === Q - GAMMA2 && r === 0 ? 0 : 1;
    return res0;
  };
  const UseHint = (h, r) => {
    const m = Math.floor((Q - 1) / (2 * GAMMA2));
    const { r1, r0 } = decompose(r);
    if (h === 1)
      return r0 > 0 ? mod(r1 + 1, m) | 0 : mod(r1 - 1, m) | 0;
    return r1 | 0;
  };
  const Power2Round = (r) => {
    const rPlus = mod(r);
    const r0 = smod(rPlus, 2 ** D) | 0;
    return { r1: Math.floor((rPlus - r0) / 2 ** D) | 0, r0 };
  };
  const hintCoder = {
    bytesLen: OMEGA + K,
    encode: (h) => {
      if (h === false)
        throw new Error("hint.encode: hint is false");
      const res = new Uint8Array(OMEGA + K);
      for (let i = 0, k = 0; i < K; i++) {
        for (let j = 0; j < N; j++)
          if (h[i][j] !== 0)
            res[k++] = j;
        res[OMEGA + i] = k;
      }
      return res;
    },
    decode: (buf) => {
      const h = [];
      let k = 0;
      for (let i = 0; i < K; i++) {
        const hi = newPoly(N);
        if (buf[OMEGA + i] < k || buf[OMEGA + i] > OMEGA)
          return false;
        for (let j = k; j < buf[OMEGA + i]; j++) {
          if (j > k && buf[j] <= buf[j - 1])
            return false;
          hi[buf[j]] = 1;
        }
        k = buf[OMEGA + i];
        h.push(hi);
      }
      for (let j = k; j < OMEGA; j++)
        if (buf[j] !== 0)
          return false;
      return h;
    }
  };
  const ETACoder = polyCoder(ETA === 2 ? 3 : 4, (i) => ETA - i, (i) => {
    if (!(-ETA <= i && i <= ETA))
      throw new Error(`malformed key s1/s3 ${i} outside of ETA range [${-ETA}, ${ETA}]`);
    return i;
  });
  const T0Coder = polyCoder(13, (i) => (1 << D - 1) - i);
  const T1Coder = polyCoder(10);
  const ZCoder = polyCoder(GAMMA1 === 1 << 17 ? 18 : 20, (i) => smod(GAMMA1 - i));
  const W1Coder = polyCoder(GAMMA2 === GAMMA2_1 ? 6 : 4);
  const W1Vec = vecCoder(W1Coder, K);
  const publicCoder = splitCoder(32, vecCoder(T1Coder, K));
  const secretCoder = splitCoder(32, 32, TR_BYTES, vecCoder(ETACoder, L), vecCoder(ETACoder, K), vecCoder(T0Coder, K));
  const sigCoder = splitCoder(C_TILDE_BYTES, vecCoder(ZCoder, L), hintCoder);
  const CoefFromHalfByte = ETA === 2 ? (n) => n < 15 ? 2 - n % 5 : false : (n) => n < 9 ? 4 - n : false;
  function RejBoundedPoly(xof) {
    const r = newPoly(N);
    for (let j = 0; j < N; ) {
      const b = xof();
      for (let i = 0; j < N && i < b.length; i += 1) {
        const d1 = CoefFromHalfByte(b[i] & 15);
        const d2 = CoefFromHalfByte(b[i] >> 4 & 15);
        if (d1 !== false)
          r[j++] = d1;
        if (j < N && d2 !== false)
          r[j++] = d2;
      }
    }
    return r;
  }
  const SampleInBall = (seed) => {
    const pre = newPoly(N);
    const s = shake256.create({}).update(seed);
    const buf = new Uint8Array(shake256.blockLen);
    s.xofInto(buf);
    const masks = buf.slice(0, 8);
    for (let i = N - TAU, pos = 8, maskPos = 0, maskBit = 0; i < N; i++) {
      let b = i + 1;
      for (; b > i; ) {
        b = buf[pos++];
        if (pos < shake256.blockLen)
          continue;
        s.xofInto(buf);
        pos = 0;
      }
      pre[i] = pre[b];
      pre[b] = 1 - ((masks[maskPos] >> maskBit++ & 1) << 1);
      if (maskBit >= 8) {
        maskPos++;
        maskBit = 0;
      }
    }
    return pre;
  };
  const polyPowerRound = (p) => {
    const res0 = newPoly(N);
    const res1 = newPoly(N);
    for (let i = 0; i < p.length; i++) {
      const { r0, r1 } = Power2Round(p[i]);
      res0[i] = r0;
      res1[i] = r1;
    }
    return { r0: res0, r1: res1 };
  };
  const polyUseHint = (u, h) => {
    for (let i = 0; i < N; i++)
      u[i] = UseHint(h[i], u[i]);
    return u;
  };
  const polyMakeHint = (a, b) => {
    const v = newPoly(N);
    let cnt = 0;
    for (let i = 0; i < N; i++) {
      const h = MakeHint(a[i], b[i]);
      v[i] = h;
      cnt += h;
    }
    return { v, cnt };
  };
  const signRandBytes = 32;
  const seedCoder = splitCoder(32, 64, 32);
  const internal = {
    signRandBytes,
    keygen: (seed) => {
      const seedDst = new Uint8Array(32 + 2);
      const randSeed = seed === void 0;
      if (randSeed)
        seed = randomBytes2(32);
      ensureBytes(seed, 32);
      seedDst.set(seed);
      if (randSeed)
        seed.fill(0);
      seedDst[32] = K;
      seedDst[33] = L;
      const [rho, rhoPrime, K_] = seedCoder.decode(shake256(seedDst, { dkLen: seedCoder.bytesLen }));
      const xofPrime = XOF2562(rhoPrime);
      const s1 = [];
      for (let i = 0; i < L; i++)
        s1.push(RejBoundedPoly(xofPrime.get(i & 255, i >> 8 & 255)));
      const s2 = [];
      for (let i = L; i < L + K; i++)
        s2.push(RejBoundedPoly(xofPrime.get(i & 255, i >> 8 & 255)));
      const s1Hat = s1.map((i) => NTT.encode(i.slice()));
      const t0 = [];
      const t1 = [];
      const xof = XOF1282(rho);
      const t = newPoly(N);
      for (let i = 0; i < K; i++) {
        t.fill(0);
        for (let j = 0; j < L; j++) {
          const aij = RejNTTPoly(xof.get(j, i));
          polyAdd(t, MultiplyNTTs(aij, s1Hat[j]));
        }
        NTT.decode(t);
        const { r0, r1 } = polyPowerRound(polyAdd(t, s2[i]));
        t0.push(r0);
        t1.push(r1);
      }
      const publicKey = publicCoder.encode([rho, t1]);
      const tr = shake256(publicKey, { dkLen: TR_BYTES });
      const secretKey = secretCoder.encode([rho, K_, tr, s1, s2, t0]);
      xof.clean();
      xofPrime.clean();
      cleanBytes(rho, rhoPrime, K_, s1, s2, s1Hat, t, t0, t1, tr, seedDst);
      return { publicKey, secretKey };
    },
    // NOTE: random is optional.
    sign: (secretKey, msg, random, externalMu = false) => {
      const [rho, _K, tr, s1, s2, t0] = secretCoder.decode(secretKey);
      const A = [];
      const xof = XOF1282(rho);
      for (let i = 0; i < K; i++) {
        const pv = [];
        for (let j = 0; j < L; j++)
          pv.push(RejNTTPoly(xof.get(j, i)));
        A.push(pv);
      }
      xof.clean();
      for (let i = 0; i < L; i++)
        NTT.encode(s1[i]);
      for (let i = 0; i < K; i++) {
        NTT.encode(s2[i]);
        NTT.encode(t0[i]);
      }
      const mu = externalMu ? msg : shake256.create({ dkLen: CRH_BYTES }).update(tr).update(msg).digest();
      const rnd = random ? random : new Uint8Array(32);
      ensureBytes(rnd);
      const rhoprime = shake256.create({ dkLen: CRH_BYTES }).update(_K).update(rnd).update(mu).digest();
      ensureBytes(rhoprime, CRH_BYTES);
      const x256 = XOF2562(rhoprime, ZCoder.bytesLen);
      main_loop: for (let kappa = 0; ; ) {
        const y = [];
        for (let i = 0; i < L; i++, kappa++)
          y.push(ZCoder.decode(x256.get(kappa & 255, kappa >> 8)()));
        const z = y.map((i) => NTT.encode(i.slice()));
        const w = [];
        for (let i = 0; i < K; i++) {
          const wi = newPoly(N);
          for (let j = 0; j < L; j++)
            polyAdd(wi, MultiplyNTTs(A[i][j], z[j]));
          NTT.decode(wi);
          w.push(wi);
        }
        const w1 = w.map((j) => j.map(HighBits));
        const cTilde = shake256.create({ dkLen: C_TILDE_BYTES }).update(mu).update(W1Vec.encode(w1)).digest();
        const cHat = NTT.encode(SampleInBall(cTilde));
        const cs1 = s1.map((i) => MultiplyNTTs(i, cHat));
        for (let i = 0; i < L; i++) {
          polyAdd(NTT.decode(cs1[i]), y[i]);
          if (polyChknorm(cs1[i], GAMMA1 - BETA))
            continue main_loop;
        }
        let cnt = 0;
        const h = [];
        for (let i = 0; i < K; i++) {
          const cs2 = NTT.decode(MultiplyNTTs(s2[i], cHat));
          const r0 = polySub(w[i], cs2).map(LowBits);
          if (polyChknorm(r0, GAMMA2 - BETA))
            continue main_loop;
          const ct0 = NTT.decode(MultiplyNTTs(t0[i], cHat));
          if (polyChknorm(ct0, GAMMA2))
            continue main_loop;
          polyAdd(r0, ct0);
          const hint = polyMakeHint(r0, w1[i]);
          h.push(hint.v);
          cnt += hint.cnt;
        }
        if (cnt > OMEGA)
          continue;
        x256.clean();
        const res = sigCoder.encode([cTilde, cs1, h]);
        cleanBytes(cTilde, cs1, h, cHat, w1, w, z, y, rhoprime, mu, s1, s2, t0, ...A);
        return res;
      }
      throw new Error("Unreachable code path reached, report this error");
    },
    verify: (publicKey, msg, sig, externalMu = false) => {
      const [rho, t1] = publicCoder.decode(publicKey);
      const tr = shake256(publicKey, { dkLen: TR_BYTES });
      if (sig.length !== sigCoder.bytesLen)
        return false;
      const [cTilde, z, h] = sigCoder.decode(sig);
      if (h === false)
        return false;
      for (let i = 0; i < L; i++)
        if (polyChknorm(z[i], GAMMA1 - BETA))
          return false;
      const mu = externalMu ? msg : shake256.create({ dkLen: CRH_BYTES }).update(tr).update(msg).digest();
      const c = NTT.encode(SampleInBall(cTilde));
      const zNtt = z.map((i) => i.slice());
      for (let i = 0; i < L; i++)
        NTT.encode(zNtt[i]);
      const wTick1 = [];
      const xof = XOF1282(rho);
      for (let i = 0; i < K; i++) {
        const ct12d = MultiplyNTTs(NTT.encode(polyShiftl(t1[i])), c);
        const Az = newPoly(N);
        for (let j = 0; j < L; j++) {
          const aij = RejNTTPoly(xof.get(j, i));
          polyAdd(Az, MultiplyNTTs(aij, zNtt[j]));
        }
        const wApprox = NTT.decode(polySub(Az, ct12d));
        wTick1.push(polyUseHint(wApprox, h[i]));
      }
      xof.clean();
      const c2 = shake256.create({ dkLen: C_TILDE_BYTES }).update(mu).update(W1Vec.encode(wTick1)).digest();
      for (const t of h) {
        const sum = t.reduce((acc, i) => acc + i, 0);
        if (!(sum <= OMEGA))
          return false;
      }
      for (const t of z)
        if (polyChknorm(t, GAMMA1 - BETA))
          return false;
      return equalBytes(cTilde, c2);
    }
  };
  return {
    internal,
    keygen: internal.keygen,
    signRandBytes: internal.signRandBytes,
    sign: (secretKey, msg, ctx = EMPTY, random) => {
      const M = getMessage(msg, ctx);
      const res = internal.sign(secretKey, M, random);
      M.fill(0);
      return res;
    },
    verify: (publicKey, msg, sig, ctx = EMPTY) => {
      return internal.verify(publicKey, getMessage(msg, ctx), sig);
    },
    prehash: (hashName) => ({
      sign: (secretKey, msg, ctx = EMPTY, random) => {
        const M = getMessagePrehash(hashName, msg, ctx);
        const res = internal.sign(secretKey, M, random);
        M.fill(0);
        return res;
      },
      verify: (publicKey, msg, sig, ctx = EMPTY) => {
        return internal.verify(publicKey, getMessagePrehash(hashName, msg, ctx), sig);
      }
    })
  };
}
var ml_dsa44 = /* @__PURE__ */ getDilithium({
  ...PARAMS[2],
  CRH_BYTES: 64,
  TR_BYTES: 64,
  C_TILDE_BYTES: 32,
  XOF128,
  XOF256
});
var ml_dsa65 = /* @__PURE__ */ getDilithium({
  ...PARAMS[3],
  CRH_BYTES: 64,
  TR_BYTES: 64,
  C_TILDE_BYTES: 48,
  XOF128,
  XOF256
});
var ml_dsa87 = /* @__PURE__ */ getDilithium({
  ...PARAMS[5],
  CRH_BYTES: 64,
  TR_BYTES: 64,
  C_TILDE_BYTES: 64,
  XOF128,
  XOF256
});

// packages/wallet-standard-pq/src/mldsa.ts
var runtime = ml_dsa44;
function mlDsa44Keygen(seed) {
  return runtime.keygen(seed);
}
function mlDsa44Sign(secretKey, message, context, random) {
  return runtime.sign(secretKey, message, context, random);
}
function mlDsa44Verify(publicKey, message, signature, context) {
  return runtime.verify(publicKey, message, signature, context);
}

// node_modules/.pnpm/@noble+curves@1.9.7/node_modules/@noble/curves/esm/utils.js
var _0n2 = /* @__PURE__ */ BigInt(0);
var _1n2 = /* @__PURE__ */ BigInt(1);
function _abool2(value, title = "") {
  if (typeof value !== "boolean") {
    const prefix = title && `"${title}"`;
    throw new Error(prefix + "expected boolean, got type=" + typeof value);
  }
  return value;
}
function _abytes2(value, length, title = "") {
  const bytes = isBytes(value);
  const len = value?.length;
  const needsLen = length !== void 0;
  if (!bytes || needsLen && len !== length) {
    const prefix = title && `"${title}" `;
    const ofLen = needsLen ? ` of length ${length}` : "";
    const got = bytes ? `length=${len}` : `type=${typeof value}`;
    throw new Error(prefix + "expected Uint8Array" + ofLen + ", got " + got);
  }
  return value;
}
function hexToNumber(hex) {
  if (typeof hex !== "string")
    throw new Error("hex string expected, got " + typeof hex);
  return hex === "" ? _0n2 : BigInt("0x" + hex);
}
function bytesToNumberBE(bytes) {
  return hexToNumber(bytesToHex(bytes));
}
function bytesToNumberLE(bytes) {
  abytes(bytes);
  return hexToNumber(bytesToHex(Uint8Array.from(bytes).reverse()));
}
function numberToBytesBE(n, len) {
  return hexToBytes(n.toString(16).padStart(len * 2, "0"));
}
function numberToBytesLE(n, len) {
  return numberToBytesBE(n, len).reverse();
}
function ensureBytes2(title, hex, expectedLength) {
  let res;
  if (typeof hex === "string") {
    try {
      res = hexToBytes(hex);
    } catch (e) {
      throw new Error(title + " must be hex string or Uint8Array, cause: " + e);
    }
  } else if (isBytes(hex)) {
    res = Uint8Array.from(hex);
  } else {
    throw new Error(title + " must be hex string or Uint8Array");
  }
  const len = res.length;
  if (typeof expectedLength === "number" && len !== expectedLength)
    throw new Error(title + " of length " + expectedLength + " expected, got " + len);
  return res;
}
function equalBytes2(a, b) {
  if (a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++)
    diff |= a[i] ^ b[i];
  return diff === 0;
}
function copyBytes(bytes) {
  return Uint8Array.from(bytes);
}
var isPosBig = (n) => typeof n === "bigint" && _0n2 <= n;
function inRange(n, min, max) {
  return isPosBig(n) && isPosBig(min) && isPosBig(max) && min <= n && n < max;
}
function aInRange(title, n, min, max) {
  if (!inRange(n, min, max))
    throw new Error("expected valid " + title + ": " + min + " <= n < " + max + ", got " + n);
}
function bitLen(n) {
  let len;
  for (len = 0; n > _0n2; n >>= _1n2, len += 1)
    ;
  return len;
}
var bitMask = (n) => (_1n2 << BigInt(n)) - _1n2;
function _validateObject(object, fields, optFields = {}) {
  if (!object || typeof object !== "object")
    throw new Error("expected valid options object");
  function checkField(fieldName, expectedType, isOpt) {
    const val = object[fieldName];
    if (isOpt && val === void 0)
      return;
    const current = typeof val;
    if (current !== expectedType || val === null)
      throw new Error(`param "${fieldName}" is invalid: expected ${expectedType}, got ${current}`);
  }
  Object.entries(fields).forEach(([k, v]) => checkField(k, v, false));
  Object.entries(optFields).forEach(([k, v]) => checkField(k, v, true));
}
var notImplemented = () => {
  throw new Error("not implemented");
};
function memoized(fn) {
  const map = /* @__PURE__ */ new WeakMap();
  return (arg, ...args) => {
    const val = map.get(arg);
    if (val !== void 0)
      return val;
    const computed = fn(arg, ...args);
    map.set(arg, computed);
    return computed;
  };
}

// node_modules/.pnpm/@noble+curves@1.9.7/node_modules/@noble/curves/esm/abstract/modular.js
var _0n3 = BigInt(0);
var _1n3 = BigInt(1);
var _2n2 = /* @__PURE__ */ BigInt(2);
var _3n = /* @__PURE__ */ BigInt(3);
var _4n = /* @__PURE__ */ BigInt(4);
var _5n = /* @__PURE__ */ BigInt(5);
var _7n2 = /* @__PURE__ */ BigInt(7);
var _8n = /* @__PURE__ */ BigInt(8);
var _9n = /* @__PURE__ */ BigInt(9);
var _16n = /* @__PURE__ */ BigInt(16);
function mod2(a, b) {
  const result = a % b;
  return result >= _0n3 ? result : b + result;
}
function pow2(x, power, modulo) {
  let res = x;
  while (power-- > _0n3) {
    res *= res;
    res %= modulo;
  }
  return res;
}
function invert(number, modulo) {
  if (number === _0n3)
    throw new Error("invert: expected non-zero number");
  if (modulo <= _0n3)
    throw new Error("invert: expected positive modulus, got " + modulo);
  let a = mod2(number, modulo);
  let b = modulo;
  let x = _0n3, y = _1n3, u = _1n3, v = _0n3;
  while (a !== _0n3) {
    const q = b / a;
    const r = b % a;
    const m = x - u * q;
    const n = y - v * q;
    b = a, a = r, x = u, y = v, u = m, v = n;
  }
  const gcd = b;
  if (gcd !== _1n3)
    throw new Error("invert: does not exist");
  return mod2(x, modulo);
}
function assertIsSquare(Fp2, root, n) {
  if (!Fp2.eql(Fp2.sqr(root), n))
    throw new Error("Cannot find square root");
}
function sqrt3mod4(Fp2, n) {
  const p1div4 = (Fp2.ORDER + _1n3) / _4n;
  const root = Fp2.pow(n, p1div4);
  assertIsSquare(Fp2, root, n);
  return root;
}
function sqrt5mod8(Fp2, n) {
  const p5div8 = (Fp2.ORDER - _5n) / _8n;
  const n2 = Fp2.mul(n, _2n2);
  const v = Fp2.pow(n2, p5div8);
  const nv = Fp2.mul(n, v);
  const i = Fp2.mul(Fp2.mul(nv, _2n2), v);
  const root = Fp2.mul(nv, Fp2.sub(i, Fp2.ONE));
  assertIsSquare(Fp2, root, n);
  return root;
}
function sqrt9mod16(P) {
  const Fp_ = Field(P);
  const tn = tonelliShanks(P);
  const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
  const c2 = tn(Fp_, c1);
  const c3 = tn(Fp_, Fp_.neg(c1));
  const c4 = (P + _7n2) / _16n;
  return (Fp2, n) => {
    let tv1 = Fp2.pow(n, c4);
    let tv2 = Fp2.mul(tv1, c1);
    const tv3 = Fp2.mul(tv1, c2);
    const tv4 = Fp2.mul(tv1, c3);
    const e1 = Fp2.eql(Fp2.sqr(tv2), n);
    const e2 = Fp2.eql(Fp2.sqr(tv3), n);
    tv1 = Fp2.cmov(tv1, tv2, e1);
    tv2 = Fp2.cmov(tv4, tv3, e2);
    const e3 = Fp2.eql(Fp2.sqr(tv2), n);
    const root = Fp2.cmov(tv1, tv2, e3);
    assertIsSquare(Fp2, root, n);
    return root;
  };
}
function tonelliShanks(P) {
  if (P < _3n)
    throw new Error("sqrt is not defined for small field");
  let Q2 = P - _1n3;
  let S = 0;
  while (Q2 % _2n2 === _0n3) {
    Q2 /= _2n2;
    S++;
  }
  let Z = _2n2;
  const _Fp = Field(P);
  while (FpLegendre(_Fp, Z) === 1) {
    if (Z++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  }
  if (S === 1)
    return sqrt3mod4;
  let cc = _Fp.pow(Z, Q2);
  const Q1div2 = (Q2 + _1n3) / _2n2;
  return function tonelliSlow(Fp2, n) {
    if (Fp2.is0(n))
      return n;
    if (FpLegendre(Fp2, n) !== 1)
      throw new Error("Cannot find square root");
    let M = S;
    let c = Fp2.mul(Fp2.ONE, cc);
    let t = Fp2.pow(n, Q2);
    let R = Fp2.pow(n, Q1div2);
    while (!Fp2.eql(t, Fp2.ONE)) {
      if (Fp2.is0(t))
        return Fp2.ZERO;
      let i = 1;
      let t_tmp = Fp2.sqr(t);
      while (!Fp2.eql(t_tmp, Fp2.ONE)) {
        i++;
        t_tmp = Fp2.sqr(t_tmp);
        if (i === M)
          throw new Error("Cannot find square root");
      }
      const exponent = _1n3 << BigInt(M - i - 1);
      const b = Fp2.pow(c, exponent);
      M = i;
      c = Fp2.sqr(b);
      t = Fp2.mul(t, c);
      R = Fp2.mul(R, b);
    }
    return R;
  };
}
function FpSqrt(P) {
  if (P % _4n === _3n)
    return sqrt3mod4;
  if (P % _8n === _5n)
    return sqrt5mod8;
  if (P % _16n === _9n)
    return sqrt9mod16(P);
  return tonelliShanks(P);
}
var isNegativeLE = (num, modulo) => (mod2(num, modulo) & _1n3) === _1n3;
var FIELD_FIELDS = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function validateField(field) {
  const initial = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  };
  const opts = FIELD_FIELDS.reduce((map, val) => {
    map[val] = "function";
    return map;
  }, initial);
  _validateObject(field, opts);
  return field;
}
function FpPow(Fp2, num, power) {
  if (power < _0n3)
    throw new Error("invalid exponent, negatives unsupported");
  if (power === _0n3)
    return Fp2.ONE;
  if (power === _1n3)
    return num;
  let p = Fp2.ONE;
  let d = num;
  while (power > _0n3) {
    if (power & _1n3)
      p = Fp2.mul(p, d);
    d = Fp2.sqr(d);
    power >>= _1n3;
  }
  return p;
}
function FpInvertBatch(Fp2, nums, passZero = false) {
  const inverted = new Array(nums.length).fill(passZero ? Fp2.ZERO : void 0);
  const multipliedAcc = nums.reduce((acc, num, i) => {
    if (Fp2.is0(num))
      return acc;
    inverted[i] = acc;
    return Fp2.mul(acc, num);
  }, Fp2.ONE);
  const invertedAcc = Fp2.inv(multipliedAcc);
  nums.reduceRight((acc, num, i) => {
    if (Fp2.is0(num))
      return acc;
    inverted[i] = Fp2.mul(acc, inverted[i]);
    return Fp2.mul(acc, num);
  }, invertedAcc);
  return inverted;
}
function FpLegendre(Fp2, n) {
  const p1mod2 = (Fp2.ORDER - _1n3) / _2n2;
  const powered = Fp2.pow(n, p1mod2);
  const yes = Fp2.eql(powered, Fp2.ONE);
  const zero = Fp2.eql(powered, Fp2.ZERO);
  const no = Fp2.eql(powered, Fp2.neg(Fp2.ONE));
  if (!yes && !zero && !no)
    throw new Error("invalid Legendre symbol result");
  return yes ? 1 : zero ? 0 : -1;
}
function nLength(n, nBitLength) {
  if (nBitLength !== void 0)
    anumber(nBitLength);
  const _nBitLength = nBitLength !== void 0 ? nBitLength : n.toString(2).length;
  const nByteLength = Math.ceil(_nBitLength / 8);
  return { nBitLength: _nBitLength, nByteLength };
}
function Field(ORDER, bitLenOrOpts, isLE3 = false, opts = {}) {
  if (ORDER <= _0n3)
    throw new Error("invalid field: expected ORDER > 0, got " + ORDER);
  let _nbitLength = void 0;
  let _sqrt = void 0;
  let modFromBytes = false;
  let allowedLengths = void 0;
  if (typeof bitLenOrOpts === "object" && bitLenOrOpts != null) {
    if (opts.sqrt || isLE3)
      throw new Error("cannot specify opts in two arguments");
    const _opts = bitLenOrOpts;
    if (_opts.BITS)
      _nbitLength = _opts.BITS;
    if (_opts.sqrt)
      _sqrt = _opts.sqrt;
    if (typeof _opts.isLE === "boolean")
      isLE3 = _opts.isLE;
    if (typeof _opts.modFromBytes === "boolean")
      modFromBytes = _opts.modFromBytes;
    allowedLengths = _opts.allowedLengths;
  } else {
    if (typeof bitLenOrOpts === "number")
      _nbitLength = bitLenOrOpts;
    if (opts.sqrt)
      _sqrt = opts.sqrt;
  }
  const { nBitLength: BITS, nByteLength: BYTES } = nLength(ORDER, _nbitLength);
  if (BYTES > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let sqrtP;
  const f = Object.freeze({
    ORDER,
    isLE: isLE3,
    BITS,
    BYTES,
    MASK: bitMask(BITS),
    ZERO: _0n3,
    ONE: _1n3,
    allowedLengths,
    create: (num) => mod2(num, ORDER),
    isValid: (num) => {
      if (typeof num !== "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof num);
      return _0n3 <= num && num < ORDER;
    },
    is0: (num) => num === _0n3,
    // is valid and invertible
    isValidNot0: (num) => !f.is0(num) && f.isValid(num),
    isOdd: (num) => (num & _1n3) === _1n3,
    neg: (num) => mod2(-num, ORDER),
    eql: (lhs, rhs) => lhs === rhs,
    sqr: (num) => mod2(num * num, ORDER),
    add: (lhs, rhs) => mod2(lhs + rhs, ORDER),
    sub: (lhs, rhs) => mod2(lhs - rhs, ORDER),
    mul: (lhs, rhs) => mod2(lhs * rhs, ORDER),
    pow: (num, power) => FpPow(f, num, power),
    div: (lhs, rhs) => mod2(lhs * invert(rhs, ORDER), ORDER),
    // Same as above, but doesn't normalize
    sqrN: (num) => num * num,
    addN: (lhs, rhs) => lhs + rhs,
    subN: (lhs, rhs) => lhs - rhs,
    mulN: (lhs, rhs) => lhs * rhs,
    inv: (num) => invert(num, ORDER),
    sqrt: _sqrt || ((n) => {
      if (!sqrtP)
        sqrtP = FpSqrt(ORDER);
      return sqrtP(f, n);
    }),
    toBytes: (num) => isLE3 ? numberToBytesLE(num, BYTES) : numberToBytesBE(num, BYTES),
    fromBytes: (bytes, skipValidation = true) => {
      if (allowedLengths) {
        if (!allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
          throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
        }
        const padded = new Uint8Array(BYTES);
        padded.set(bytes, isLE3 ? 0 : padded.length - bytes.length);
        bytes = padded;
      }
      if (bytes.length !== BYTES)
        throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
      let scalar = isLE3 ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
      if (modFromBytes)
        scalar = mod2(scalar, ORDER);
      if (!skipValidation) {
        if (!f.isValid(scalar))
          throw new Error("invalid field element: outside of range 0..ORDER");
      }
      return scalar;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (lst) => FpInvertBatch(f, lst),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (a, b, c) => c ? b : a
  });
  return Object.freeze(f);
}

// node_modules/.pnpm/@noble+curves@1.9.7/node_modules/@noble/curves/esm/abstract/curve.js
var _0n4 = BigInt(0);
var _1n4 = BigInt(1);
function negateCt(condition, item) {
  const neg = item.negate();
  return condition ? neg : item;
}
function normalizeZ(c, points) {
  const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
  return points.map((p, i) => c.fromAffine(p.toAffine(invertedZs[i])));
}
function validateW(W, bits) {
  if (!Number.isSafeInteger(W) || W <= 0 || W > bits)
    throw new Error("invalid window size, expected [1.." + bits + "], got W=" + W);
}
function calcWOpts(W, scalarBits) {
  validateW(W, scalarBits);
  const windows = Math.ceil(scalarBits / W) + 1;
  const windowSize = 2 ** (W - 1);
  const maxNumber = 2 ** W;
  const mask = bitMask(W);
  const shiftBy = BigInt(W);
  return { windows, windowSize, mask, maxNumber, shiftBy };
}
function calcOffsets(n, window, wOpts) {
  const { windowSize, mask, maxNumber, shiftBy } = wOpts;
  let wbits = Number(n & mask);
  let nextN = n >> shiftBy;
  if (wbits > windowSize) {
    wbits -= maxNumber;
    nextN += _1n4;
  }
  const offsetStart = window * windowSize;
  const offset = offsetStart + Math.abs(wbits) - 1;
  const isZero = wbits === 0;
  const isNeg = wbits < 0;
  const isNegF = window % 2 !== 0;
  const offsetF = offsetStart;
  return { nextN, offset, isZero, isNeg, isNegF, offsetF };
}
function validateMSMPoints(points, c) {
  if (!Array.isArray(points))
    throw new Error("array expected");
  points.forEach((p, i) => {
    if (!(p instanceof c))
      throw new Error("invalid point at index " + i);
  });
}
function validateMSMScalars(scalars, field) {
  if (!Array.isArray(scalars))
    throw new Error("array of scalars expected");
  scalars.forEach((s, i) => {
    if (!field.isValid(s))
      throw new Error("invalid scalar at index " + i);
  });
}
var pointPrecomputes = /* @__PURE__ */ new WeakMap();
var pointWindowSizes = /* @__PURE__ */ new WeakMap();
function getW(P) {
  return pointWindowSizes.get(P) || 1;
}
function assert0(n) {
  if (n !== _0n4)
    throw new Error("invalid wNAF");
}
var wNAF = class {
  // Parametrized with a given Point class (not individual point)
  constructor(Point, bits) {
    this.BASE = Point.BASE;
    this.ZERO = Point.ZERO;
    this.Fn = Point.Fn;
    this.bits = bits;
  }
  // non-const time multiplication ladder
  _unsafeLadder(elm, n, p = this.ZERO) {
    let d = elm;
    while (n > _0n4) {
      if (n & _1n4)
        p = p.add(d);
      d = d.double();
      n >>= _1n4;
    }
    return p;
  }
  /**
   * Creates a wNAF precomputation window. Used for caching.
   * Default window size is set by `utils.precompute()` and is equal to 8.
   * Number of precomputed points depends on the curve size:
   * 2^(𝑊−1) * (Math.ceil(𝑛 / 𝑊) + 1), where:
   * - 𝑊 is the window size
   * - 𝑛 is the bitlength of the curve order.
   * For a 256-bit curve and window size 8, the number of precomputed points is 128 * 33 = 4224.
   * @param point Point instance
   * @param W window size
   * @returns precomputed point tables flattened to a single array
   */
  precomputeWindow(point, W) {
    const { windows, windowSize } = calcWOpts(W, this.bits);
    const points = [];
    let p = point;
    let base = p;
    for (let window = 0; window < windows; window++) {
      base = p;
      points.push(base);
      for (let i = 1; i < windowSize; i++) {
        base = base.add(p);
        points.push(base);
      }
      p = base.double();
    }
    return points;
  }
  /**
   * Implements ec multiplication using precomputed tables and w-ary non-adjacent form.
   * More compact implementation:
   * https://github.com/paulmillr/noble-secp256k1/blob/47cb1669b6e506ad66b35fe7d76132ae97465da2/index.ts#L502-L541
   * @returns real and fake (for const-time) points
   */
  wNAF(W, precomputes, n) {
    if (!this.Fn.isValid(n))
      throw new Error("invalid scalar");
    let p = this.ZERO;
    let f = this.BASE;
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      const { nextN, offset, isZero, isNeg, isNegF, offsetF } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero) {
        f = f.add(negateCt(isNegF, precomputes[offsetF]));
      } else {
        p = p.add(negateCt(isNeg, precomputes[offset]));
      }
    }
    assert0(n);
    return { p, f };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(W, precomputes, n, acc = this.ZERO) {
    const wo = calcWOpts(W, this.bits);
    for (let window = 0; window < wo.windows; window++) {
      if (n === _0n4)
        break;
      const { nextN, offset, isZero, isNeg } = calcOffsets(n, window, wo);
      n = nextN;
      if (isZero) {
        continue;
      } else {
        const item = precomputes[offset];
        acc = acc.add(isNeg ? item.negate() : item);
      }
    }
    assert0(n);
    return acc;
  }
  getPrecomputes(W, point, transform) {
    let comp = pointPrecomputes.get(point);
    if (!comp) {
      comp = this.precomputeWindow(point, W);
      if (W !== 1) {
        if (typeof transform === "function")
          comp = transform(comp);
        pointPrecomputes.set(point, comp);
      }
    }
    return comp;
  }
  cached(point, scalar, transform) {
    const W = getW(point);
    return this.wNAF(W, this.getPrecomputes(W, point, transform), scalar);
  }
  unsafe(point, scalar, transform, prev) {
    const W = getW(point);
    if (W === 1)
      return this._unsafeLadder(point, scalar, prev);
    return this.wNAFUnsafe(W, this.getPrecomputes(W, point, transform), scalar, prev);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(P, W) {
    validateW(W, this.bits);
    pointWindowSizes.set(P, W);
    pointPrecomputes.delete(P);
  }
  hasCache(elm) {
    return getW(elm) !== 1;
  }
};
function pippenger(c, fieldN, points, scalars) {
  validateMSMPoints(points, c);
  validateMSMScalars(scalars, fieldN);
  const plength = points.length;
  const slength = scalars.length;
  if (plength !== slength)
    throw new Error("arrays of points and scalars must have equal length");
  const zero = c.ZERO;
  const wbits = bitLen(BigInt(plength));
  let windowSize = 1;
  if (wbits > 12)
    windowSize = wbits - 3;
  else if (wbits > 4)
    windowSize = wbits - 2;
  else if (wbits > 0)
    windowSize = 2;
  const MASK = bitMask(windowSize);
  const buckets = new Array(Number(MASK) + 1).fill(zero);
  const lastBits = Math.floor((fieldN.BITS - 1) / windowSize) * windowSize;
  let sum = zero;
  for (let i = lastBits; i >= 0; i -= windowSize) {
    buckets.fill(zero);
    for (let j = 0; j < slength; j++) {
      const scalar = scalars[j];
      const wbits2 = Number(scalar >> BigInt(i) & MASK);
      buckets[wbits2] = buckets[wbits2].add(points[j]);
    }
    let resI = zero;
    for (let j = buckets.length - 1, sumI = zero; j > 0; j--) {
      sumI = sumI.add(buckets[j]);
      resI = resI.add(sumI);
    }
    sum = sum.add(resI);
    if (i !== 0)
      for (let j = 0; j < windowSize; j++)
        sum = sum.double();
  }
  return sum;
}
function createField(order, field, isLE3) {
  if (field) {
    if (field.ORDER !== order)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    validateField(field);
    return field;
  } else {
    return Field(order, { isLE: isLE3 });
  }
}
function _createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
  if (FpFnLE === void 0)
    FpFnLE = type === "edwards";
  if (!CURVE || typeof CURVE !== "object")
    throw new Error(`expected valid ${type} CURVE object`);
  for (const p of ["p", "n", "h"]) {
    const val = CURVE[p];
    if (!(typeof val === "bigint" && val > _0n4))
      throw new Error(`CURVE.${p} must be positive bigint`);
  }
  const Fp2 = createField(CURVE.p, curveOpts.Fp, FpFnLE);
  const Fn2 = createField(CURVE.n, curveOpts.Fn, FpFnLE);
  const _b = type === "weierstrass" ? "b" : "d";
  const params = ["Gx", "Gy", "a", _b];
  for (const p of params) {
    if (!Fp2.isValid(CURVE[p]))
      throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
  }
  CURVE = Object.freeze(Object.assign({}, CURVE));
  return { CURVE, Fp: Fp2, Fn: Fn2 };
}

// node_modules/.pnpm/@noble+curves@1.9.7/node_modules/@noble/curves/esm/abstract/edwards.js
var _0n5 = BigInt(0);
var _1n5 = BigInt(1);
var _2n3 = BigInt(2);
var _8n2 = BigInt(8);
function isEdValidXY(Fp2, CURVE, x, y) {
  const x2 = Fp2.sqr(x);
  const y2 = Fp2.sqr(y);
  const left = Fp2.add(Fp2.mul(CURVE.a, x2), y2);
  const right = Fp2.add(Fp2.ONE, Fp2.mul(CURVE.d, Fp2.mul(x2, y2)));
  return Fp2.eql(left, right);
}
function edwards(params, extraOpts = {}) {
  const validated = _createCurveFields("edwards", params, extraOpts, extraOpts.FpFnLE);
  const { Fp: Fp2, Fn: Fn2 } = validated;
  let CURVE = validated.CURVE;
  const { h: cofactor } = CURVE;
  _validateObject(extraOpts, {}, { uvRatio: "function" });
  const MASK = _2n3 << BigInt(Fn2.BYTES * 8) - _1n5;
  const modP = (n) => Fp2.create(n);
  const uvRatio2 = extraOpts.uvRatio || ((u, v) => {
    try {
      return { isValid: true, value: Fp2.sqrt(Fp2.div(u, v)) };
    } catch (e) {
      return { isValid: false, value: _0n5 };
    }
  });
  if (!isEdValidXY(Fp2, CURVE, CURVE.Gx, CURVE.Gy))
    throw new Error("bad curve params: generator point");
  function acoord(title, n, banZero = false) {
    const min = banZero ? _1n5 : _0n5;
    aInRange("coordinate " + title, n, min, MASK);
    return n;
  }
  function aextpoint(other) {
    if (!(other instanceof Point))
      throw new Error("ExtendedPoint expected");
  }
  const toAffineMemo = memoized((p, iz) => {
    const { X, Y, Z } = p;
    const is0 = p.is0();
    if (iz == null)
      iz = is0 ? _8n2 : Fp2.inv(Z);
    const x = modP(X * iz);
    const y = modP(Y * iz);
    const zz = Fp2.mul(Z, iz);
    if (is0)
      return { x: _0n5, y: _1n5 };
    if (zz !== _1n5)
      throw new Error("invZ was invalid");
    return { x, y };
  });
  const assertValidMemo = memoized((p) => {
    const { a, d } = CURVE;
    if (p.is0())
      throw new Error("bad point: ZERO");
    const { X, Y, Z, T } = p;
    const X2 = modP(X * X);
    const Y2 = modP(Y * Y);
    const Z2 = modP(Z * Z);
    const Z4 = modP(Z2 * Z2);
    const aX2 = modP(X2 * a);
    const left = modP(Z2 * modP(aX2 + Y2));
    const right = modP(Z4 + modP(d * modP(X2 * Y2)));
    if (left !== right)
      throw new Error("bad point: equation left != right (1)");
    const XY = modP(X * Y);
    const ZT = modP(Z * T);
    if (XY !== ZT)
      throw new Error("bad point: equation left != right (2)");
    return true;
  });
  class Point {
    constructor(X, Y, Z, T) {
      this.X = acoord("x", X);
      this.Y = acoord("y", Y);
      this.Z = acoord("z", Z, true);
      this.T = acoord("t", T);
      Object.freeze(this);
    }
    static CURVE() {
      return CURVE;
    }
    static fromAffine(p) {
      if (p instanceof Point)
        throw new Error("extended point not allowed");
      const { x, y } = p || {};
      acoord("x", x);
      acoord("y", y);
      return new Point(x, y, _1n5, modP(x * y));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(bytes, zip215 = false) {
      const len = Fp2.BYTES;
      const { a, d } = CURVE;
      bytes = copyBytes(_abytes2(bytes, len, "point"));
      _abool2(zip215, "zip215");
      const normed = copyBytes(bytes);
      const lastByte = bytes[len - 1];
      normed[len - 1] = lastByte & ~128;
      const y = bytesToNumberLE(normed);
      const max = zip215 ? MASK : Fp2.ORDER;
      aInRange("point.y", y, _0n5, max);
      const y2 = modP(y * y);
      const u = modP(y2 - _1n5);
      const v = modP(d * y2 - a);
      let { isValid, value: x } = uvRatio2(u, v);
      if (!isValid)
        throw new Error("bad point: invalid y coordinate");
      const isXOdd = (x & _1n5) === _1n5;
      const isLastByteOdd = (lastByte & 128) !== 0;
      if (!zip215 && x === _0n5 && isLastByteOdd)
        throw new Error("bad point: x=0 and x_0=1");
      if (isLastByteOdd !== isXOdd)
        x = modP(-x);
      return Point.fromAffine({ x, y });
    }
    static fromHex(bytes, zip215 = false) {
      return Point.fromBytes(ensureBytes2("point", bytes), zip215);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(windowSize = 8, isLazy = true) {
      wnaf.createCache(this, windowSize);
      if (!isLazy)
        this.multiply(_2n3);
      return this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      assertValidMemo(this);
    }
    // Compare one point to another.
    equals(other) {
      aextpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      const X1Z2 = modP(X1 * Z2);
      const X2Z1 = modP(X2 * Z1);
      const Y1Z2 = modP(Y1 * Z2);
      const Y2Z1 = modP(Y2 * Z1);
      return X1Z2 === X2Z1 && Y1Z2 === Y2Z1;
    }
    is0() {
      return this.equals(Point.ZERO);
    }
    negate() {
      return new Point(modP(-this.X), this.Y, this.Z, modP(-this.T));
    }
    // Fast algo for doubling Extended Point.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#doubling-dbl-2008-hwcd
    // Cost: 4M + 4S + 1*a + 6add + 1*2.
    double() {
      const { a } = CURVE;
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const A = modP(X1 * X1);
      const B = modP(Y1 * Y1);
      const C = modP(_2n3 * modP(Z1 * Z1));
      const D2 = modP(a * A);
      const x1y1 = X1 + Y1;
      const E = modP(modP(x1y1 * x1y1) - A - B);
      const G = D2 + B;
      const F2 = G - C;
      const H = D2 - B;
      const X3 = modP(E * F2);
      const Y3 = modP(G * H);
      const T3 = modP(E * H);
      const Z3 = modP(F2 * G);
      return new Point(X3, Y3, Z3, T3);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(other) {
      aextpoint(other);
      const { a, d } = CURVE;
      const { X: X1, Y: Y1, Z: Z1, T: T1 } = this;
      const { X: X2, Y: Y2, Z: Z2, T: T2 } = other;
      const A = modP(X1 * X2);
      const B = modP(Y1 * Y2);
      const C = modP(T1 * d * T2);
      const D2 = modP(Z1 * Z2);
      const E = modP((X1 + Y1) * (X2 + Y2) - A - B);
      const F2 = D2 - C;
      const G = D2 + C;
      const H = modP(B - a * A);
      const X3 = modP(E * F2);
      const Y3 = modP(G * H);
      const T3 = modP(E * H);
      const Z3 = modP(F2 * G);
      return new Point(X3, Y3, Z3, T3);
    }
    subtract(other) {
      return this.add(other.negate());
    }
    // Constant-time multiplication.
    multiply(scalar) {
      if (!Fn2.isValidNot0(scalar))
        throw new Error("invalid scalar: expected 1 <= sc < curve.n");
      const { p, f } = wnaf.cached(this, scalar, (p2) => normalizeZ(Point, p2));
      return normalizeZ(Point, [p, f])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Does NOT allow scalars higher than CURVE.n.
    // Accepts optional accumulator to merge with multiply (important for sparse scalars)
    multiplyUnsafe(scalar, acc = Point.ZERO) {
      if (!Fn2.isValid(scalar))
        throw new Error("invalid scalar: expected 0 <= sc < curve.n");
      if (scalar === _0n5)
        return Point.ZERO;
      if (this.is0() || scalar === _1n5)
        return this;
      return wnaf.unsafe(this, scalar, (p) => normalizeZ(Point, p), acc);
    }
    // Checks if point is of small order.
    // If you add something to small order point, you will have "dirty"
    // point with torsion component.
    // Multiplies point by cofactor and checks if the result is 0.
    isSmallOrder() {
      return this.multiplyUnsafe(cofactor).is0();
    }
    // Multiplies point by curve order and checks if the result is 0.
    // Returns `false` is the point is dirty.
    isTorsionFree() {
      return wnaf.unsafe(this, CURVE.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(invertedZ) {
      return toAffineMemo(this, invertedZ);
    }
    clearCofactor() {
      if (cofactor === _1n5)
        return this;
      return this.multiplyUnsafe(cofactor);
    }
    toBytes() {
      const { x, y } = this.toAffine();
      const bytes = Fp2.toBytes(y);
      bytes[bytes.length - 1] |= x & _1n5 ? 128 : 0;
      return bytes;
    }
    toHex() {
      return bytesToHex(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
    // TODO: remove
    get ex() {
      return this.X;
    }
    get ey() {
      return this.Y;
    }
    get ez() {
      return this.Z;
    }
    get et() {
      return this.T;
    }
    static normalizeZ(points) {
      return normalizeZ(Point, points);
    }
    static msm(points, scalars) {
      return pippenger(Point, Fn2, points, scalars);
    }
    _setWindowSize(windowSize) {
      this.precompute(windowSize);
    }
    toRawBytes() {
      return this.toBytes();
    }
  }
  Point.BASE = new Point(CURVE.Gx, CURVE.Gy, _1n5, modP(CURVE.Gx * CURVE.Gy));
  Point.ZERO = new Point(_0n5, _1n5, _1n5, _0n5);
  Point.Fp = Fp2;
  Point.Fn = Fn2;
  const wnaf = new wNAF(Point, Fn2.BITS);
  Point.BASE.precompute(8);
  return Point;
}
var PrimeEdwardsPoint = class {
  constructor(ep) {
    this.ep = ep;
  }
  // Static methods that must be implemented by subclasses
  static fromBytes(_bytes) {
    notImplemented();
  }
  static fromHex(_hex) {
    notImplemented();
  }
  get x() {
    return this.toAffine().x;
  }
  get y() {
    return this.toAffine().y;
  }
  // Common implementations
  clearCofactor() {
    return this;
  }
  assertValidity() {
    this.ep.assertValidity();
  }
  toAffine(invertedZ) {
    return this.ep.toAffine(invertedZ);
  }
  toHex() {
    return bytesToHex(this.toBytes());
  }
  toString() {
    return this.toHex();
  }
  isTorsionFree() {
    return true;
  }
  isSmallOrder() {
    return false;
  }
  add(other) {
    this.assertSame(other);
    return this.init(this.ep.add(other.ep));
  }
  subtract(other) {
    this.assertSame(other);
    return this.init(this.ep.subtract(other.ep));
  }
  multiply(scalar) {
    return this.init(this.ep.multiply(scalar));
  }
  multiplyUnsafe(scalar) {
    return this.init(this.ep.multiplyUnsafe(scalar));
  }
  double() {
    return this.init(this.ep.double());
  }
  negate() {
    return this.init(this.ep.negate());
  }
  precompute(windowSize, isLazy) {
    return this.init(this.ep.precompute(windowSize, isLazy));
  }
  /** @deprecated use `toBytes` */
  toRawBytes() {
    return this.toBytes();
  }
};
function eddsa(Point, cHash, eddsaOpts = {}) {
  if (typeof cHash !== "function")
    throw new Error('"hash" function param is required');
  _validateObject(eddsaOpts, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    mapToCurve: "function"
  });
  const { prehash } = eddsaOpts;
  const { BASE, Fp: Fp2, Fn: Fn2 } = Point;
  const randomBytes3 = eddsaOpts.randomBytes || randomBytes;
  const adjustScalarBytes2 = eddsaOpts.adjustScalarBytes || ((bytes) => bytes);
  const domain = eddsaOpts.domain || ((data, ctx, phflag) => {
    _abool2(phflag, "phflag");
    if (ctx.length || phflag)
      throw new Error("Contexts/pre-hash are not supported");
    return data;
  });
  function modN_LE(hash) {
    return Fn2.create(bytesToNumberLE(hash));
  }
  function getPrivateScalar(key) {
    const len = lengths.secretKey;
    key = ensureBytes2("private key", key, len);
    const hashed = ensureBytes2("hashed private key", cHash(key), 2 * len);
    const head = adjustScalarBytes2(hashed.slice(0, len));
    const prefix = hashed.slice(len, 2 * len);
    const scalar = modN_LE(head);
    return { head, prefix, scalar };
  }
  function getExtendedPublicKey(secretKey) {
    const { head, prefix, scalar } = getPrivateScalar(secretKey);
    const point = BASE.multiply(scalar);
    const pointBytes = point.toBytes();
    return { head, prefix, scalar, point, pointBytes };
  }
  function getPublicKey(secretKey) {
    return getExtendedPublicKey(secretKey).pointBytes;
  }
  function hashDomainToScalar(context = Uint8Array.of(), ...msgs) {
    const msg = concatBytes(...msgs);
    return modN_LE(cHash(domain(msg, ensureBytes2("context", context), !!prehash)));
  }
  function sign(msg, secretKey, options = {}) {
    msg = ensureBytes2("message", msg);
    if (prehash)
      msg = prehash(msg);
    const { prefix, scalar, pointBytes } = getExtendedPublicKey(secretKey);
    const r = hashDomainToScalar(options.context, prefix, msg);
    const R = BASE.multiply(r).toBytes();
    const k = hashDomainToScalar(options.context, R, pointBytes, msg);
    const s = Fn2.create(r + k * scalar);
    if (!Fn2.isValid(s))
      throw new Error("sign failed: invalid s");
    const rs = concatBytes(R, Fn2.toBytes(s));
    return _abytes2(rs, lengths.signature, "result");
  }
  const verifyOpts = { zip215: true };
  function verify(sig, msg, publicKey, options = verifyOpts) {
    const { context, zip215 } = options;
    const len = lengths.signature;
    sig = ensureBytes2("signature", sig, len);
    msg = ensureBytes2("message", msg);
    publicKey = ensureBytes2("publicKey", publicKey, lengths.publicKey);
    if (zip215 !== void 0)
      _abool2(zip215, "zip215");
    if (prehash)
      msg = prehash(msg);
    const mid = len / 2;
    const r = sig.subarray(0, mid);
    const s = bytesToNumberLE(sig.subarray(mid, len));
    let A, R, SB;
    try {
      A = Point.fromBytes(publicKey, zip215);
      R = Point.fromBytes(r, zip215);
      SB = BASE.multiplyUnsafe(s);
    } catch (error) {
      return false;
    }
    if (!zip215 && A.isSmallOrder())
      return false;
    const k = hashDomainToScalar(context, R.toBytes(), A.toBytes(), msg);
    const RkA = R.add(A.multiplyUnsafe(k));
    return RkA.subtract(SB).clearCofactor().is0();
  }
  const _size = Fp2.BYTES;
  const lengths = {
    secretKey: _size,
    publicKey: _size,
    signature: 2 * _size,
    seed: _size
  };
  function randomSecretKey(seed = randomBytes3(lengths.seed)) {
    return _abytes2(seed, lengths.seed, "seed");
  }
  function keygen(seed) {
    const secretKey = utils.randomSecretKey(seed);
    return { secretKey, publicKey: getPublicKey(secretKey) };
  }
  function isValidSecretKey(key) {
    return isBytes(key) && key.length === Fn2.BYTES;
  }
  function isValidPublicKey(key, zip215) {
    try {
      return !!Point.fromBytes(key, zip215);
    } catch (error) {
      return false;
    }
  }
  const utils = {
    getExtendedPublicKey,
    randomSecretKey,
    isValidSecretKey,
    isValidPublicKey,
    /**
     * Converts ed public key to x public key. Uses formula:
     * - ed25519:
     *   - `(u, v) = ((1+y)/(1-y), sqrt(-486664)*u/x)`
     *   - `(x, y) = (sqrt(-486664)*u/v, (u-1)/(u+1))`
     * - ed448:
     *   - `(u, v) = ((y-1)/(y+1), sqrt(156324)*u/x)`
     *   - `(x, y) = (sqrt(156324)*u/v, (1+u)/(1-u))`
     */
    toMontgomery(publicKey) {
      const { y } = Point.fromBytes(publicKey);
      const size = lengths.publicKey;
      const is25519 = size === 32;
      if (!is25519 && size !== 57)
        throw new Error("only defined for 25519 and 448");
      const u = is25519 ? Fp2.div(_1n5 + y, _1n5 - y) : Fp2.div(y - _1n5, y + _1n5);
      return Fp2.toBytes(u);
    },
    toMontgomerySecret(secretKey) {
      const size = lengths.secretKey;
      _abytes2(secretKey, size);
      const hashed = cHash(secretKey.subarray(0, size));
      return adjustScalarBytes2(hashed).subarray(0, size);
    },
    /** @deprecated */
    randomPrivateKey: randomSecretKey,
    /** @deprecated */
    precompute(windowSize = 8, point = Point.BASE) {
      return point.precompute(windowSize, false);
    }
  };
  return Object.freeze({
    keygen,
    getPublicKey,
    sign,
    verify,
    utils,
    Point,
    lengths
  });
}
function _eddsa_legacy_opts_to_new(c) {
  const CURVE = {
    a: c.a,
    d: c.d,
    p: c.Fp.ORDER,
    n: c.n,
    h: c.h,
    Gx: c.Gx,
    Gy: c.Gy
  };
  const Fp2 = c.Fp;
  const Fn2 = Field(CURVE.n, c.nBitLength, true);
  const curveOpts = { Fp: Fp2, Fn: Fn2, uvRatio: c.uvRatio };
  const eddsaOpts = {
    randomBytes: c.randomBytes,
    adjustScalarBytes: c.adjustScalarBytes,
    domain: c.domain,
    prehash: c.prehash,
    mapToCurve: c.mapToCurve
  };
  return { CURVE, curveOpts, hash: c.hash, eddsaOpts };
}
function _eddsa_new_output_to_legacy(c, eddsa2) {
  const Point = eddsa2.Point;
  const legacy = Object.assign({}, eddsa2, {
    ExtendedPoint: Point,
    CURVE: c,
    nBitLength: Point.Fn.BITS,
    nByteLength: Point.Fn.BYTES
  });
  return legacy;
}
function twistedEdwards(c) {
  const { CURVE, curveOpts, hash, eddsaOpts } = _eddsa_legacy_opts_to_new(c);
  const Point = edwards(CURVE, curveOpts);
  const EDDSA = eddsa(Point, hash, eddsaOpts);
  return _eddsa_new_output_to_legacy(c, EDDSA);
}

// node_modules/.pnpm/@noble+curves@1.9.7/node_modules/@noble/curves/esm/ed25519.js
var _0n6 = /* @__PURE__ */ BigInt(0);
var _1n6 = BigInt(1);
var _2n4 = BigInt(2);
var _3n2 = BigInt(3);
var _5n2 = BigInt(5);
var _8n3 = BigInt(8);
var ed25519_CURVE_p = BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed");
var ed25519_CURVE = /* @__PURE__ */ (() => ({
  p: ed25519_CURVE_p,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: _8n3,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
}))();
function ed25519_pow_2_252_3(x) {
  const _10n = BigInt(10), _20n = BigInt(20), _40n = BigInt(40), _80n = BigInt(80);
  const P = ed25519_CURVE_p;
  const x2 = x * x % P;
  const b2 = x2 * x % P;
  const b4 = pow2(b2, _2n4, P) * b2 % P;
  const b5 = pow2(b4, _1n6, P) * x % P;
  const b10 = pow2(b5, _5n2, P) * b5 % P;
  const b20 = pow2(b10, _10n, P) * b10 % P;
  const b40 = pow2(b20, _20n, P) * b20 % P;
  const b80 = pow2(b40, _40n, P) * b40 % P;
  const b160 = pow2(b80, _80n, P) * b80 % P;
  const b240 = pow2(b160, _80n, P) * b80 % P;
  const b250 = pow2(b240, _10n, P) * b10 % P;
  const pow_p_5_8 = pow2(b250, _2n4, P) * x % P;
  return { pow_p_5_8, b2 };
}
function adjustScalarBytes(bytes) {
  bytes[0] &= 248;
  bytes[31] &= 127;
  bytes[31] |= 64;
  return bytes;
}
var ED25519_SQRT_M1 = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function uvRatio(u, v) {
  const P = ed25519_CURVE_p;
  const v3 = mod2(v * v * v, P);
  const v7 = mod2(v3 * v3 * v, P);
  const pow = ed25519_pow_2_252_3(u * v7).pow_p_5_8;
  let x = mod2(u * v3 * pow, P);
  const vx2 = mod2(v * x * x, P);
  const root1 = x;
  const root2 = mod2(x * ED25519_SQRT_M1, P);
  const useRoot1 = vx2 === u;
  const useRoot2 = vx2 === mod2(-u, P);
  const noRoot = vx2 === mod2(-u * ED25519_SQRT_M1, P);
  if (useRoot1)
    x = root1;
  if (useRoot2 || noRoot)
    x = root2;
  if (isNegativeLE(x, P))
    x = mod2(-x, P);
  return { isValid: useRoot1 || useRoot2, value: x };
}
var Fp = /* @__PURE__ */ (() => Field(ed25519_CURVE.p, { isLE: true }))();
var Fn = /* @__PURE__ */ (() => Field(ed25519_CURVE.n, { isLE: true }))();
var ed25519Defaults = /* @__PURE__ */ (() => ({
  ...ed25519_CURVE,
  Fp,
  hash: sha512,
  adjustScalarBytes,
  // dom2
  // Ratio of u to v. Allows us to combine inversion and square root. Uses algo from RFC8032 5.1.3.
  // Constant-time, u/√v
  uvRatio
}))();
var ed25519 = /* @__PURE__ */ (() => twistedEdwards(ed25519Defaults))();
var SQRT_M1 = ED25519_SQRT_M1;
var SQRT_AD_MINUS_ONE = /* @__PURE__ */ BigInt("25063068953384623474111414158702152701244531502492656460079210482610430750235");
var INVSQRT_A_MINUS_D = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578");
var ONE_MINUS_D_SQ = /* @__PURE__ */ BigInt("1159843021668779879193775521855586647937357759715417654439879720876111806838");
var D_MINUS_ONE_SQ = /* @__PURE__ */ BigInt("40440834346308536858101042469323190826248399146238708352240133220865137265952");
var invertSqrt = (number) => uvRatio(_1n6, number);
var MAX_255B = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
var bytes255ToNumberLE = (bytes) => ed25519.Point.Fp.create(bytesToNumberLE(bytes) & MAX_255B);
function calcElligatorRistrettoMap(r0) {
  const { d } = ed25519_CURVE;
  const P = ed25519_CURVE_p;
  const mod3 = (n) => Fp.create(n);
  const r = mod3(SQRT_M1 * r0 * r0);
  const Ns = mod3((r + _1n6) * ONE_MINUS_D_SQ);
  let c = BigInt(-1);
  const D2 = mod3((c - d * r) * mod3(r + d));
  let { isValid: Ns_D_is_sq, value: s } = uvRatio(Ns, D2);
  let s_ = mod3(s * r0);
  if (!isNegativeLE(s_, P))
    s_ = mod3(-s_);
  if (!Ns_D_is_sq)
    s = s_;
  if (!Ns_D_is_sq)
    c = r;
  const Nt = mod3(c * (r - _1n6) * D_MINUS_ONE_SQ - D2);
  const s2 = s * s;
  const W0 = mod3((s + s) * D2);
  const W1 = mod3(Nt * SQRT_AD_MINUS_ONE);
  const W2 = mod3(_1n6 - s2);
  const W3 = mod3(_1n6 + s2);
  return new ed25519.Point(mod3(W0 * W3), mod3(W2 * W1), mod3(W1 * W3), mod3(W0 * W2));
}
function ristretto255_map(bytes) {
  abytes(bytes, 64);
  const r1 = bytes255ToNumberLE(bytes.subarray(0, 32));
  const R1 = calcElligatorRistrettoMap(r1);
  const r2 = bytes255ToNumberLE(bytes.subarray(32, 64));
  const R2 = calcElligatorRistrettoMap(r2);
  return new _RistrettoPoint(R1.add(R2));
}
var _RistrettoPoint = class __RistrettoPoint extends PrimeEdwardsPoint {
  constructor(ep) {
    super(ep);
  }
  static fromAffine(ap) {
    return new __RistrettoPoint(ed25519.Point.fromAffine(ap));
  }
  assertSame(other) {
    if (!(other instanceof __RistrettoPoint))
      throw new Error("RistrettoPoint expected");
  }
  init(ep) {
    return new __RistrettoPoint(ep);
  }
  /** @deprecated use `import { ristretto255_hasher } from '@noble/curves/ed25519.js';` */
  static hashToCurve(hex) {
    return ristretto255_map(ensureBytes2("ristrettoHash", hex, 64));
  }
  static fromBytes(bytes) {
    abytes(bytes, 32);
    const { a, d } = ed25519_CURVE;
    const P = ed25519_CURVE_p;
    const mod3 = (n) => Fp.create(n);
    const s = bytes255ToNumberLE(bytes);
    if (!equalBytes2(Fp.toBytes(s), bytes) || isNegativeLE(s, P))
      throw new Error("invalid ristretto255 encoding 1");
    const s2 = mod3(s * s);
    const u1 = mod3(_1n6 + a * s2);
    const u2 = mod3(_1n6 - a * s2);
    const u1_2 = mod3(u1 * u1);
    const u2_2 = mod3(u2 * u2);
    const v = mod3(a * d * u1_2 - u2_2);
    const { isValid, value: I } = invertSqrt(mod3(v * u2_2));
    const Dx = mod3(I * u2);
    const Dy = mod3(I * Dx * v);
    let x = mod3((s + s) * Dx);
    if (isNegativeLE(x, P))
      x = mod3(-x);
    const y = mod3(u1 * Dy);
    const t = mod3(x * y);
    if (!isValid || isNegativeLE(t, P) || y === _0n6)
      throw new Error("invalid ristretto255 encoding 2");
    return new __RistrettoPoint(new ed25519.Point(x, y, _1n6, t));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(hex) {
    return __RistrettoPoint.fromBytes(ensureBytes2("ristrettoHex", hex, 32));
  }
  static msm(points, scalars) {
    return pippenger(__RistrettoPoint, ed25519.Point.Fn, points, scalars);
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X, Y, Z, T } = this.ep;
    const P = ed25519_CURVE_p;
    const mod3 = (n) => Fp.create(n);
    const u1 = mod3(mod3(Z + Y) * mod3(Z - Y));
    const u2 = mod3(X * Y);
    const u2sq = mod3(u2 * u2);
    const { value: invsqrt } = invertSqrt(mod3(u1 * u2sq));
    const D1 = mod3(invsqrt * u1);
    const D2 = mod3(invsqrt * u2);
    const zInv = mod3(D1 * D2 * T);
    let D3;
    if (isNegativeLE(T * zInv, P)) {
      let _x = mod3(Y * SQRT_M1);
      let _y = mod3(X * SQRT_M1);
      X = _x;
      Y = _y;
      D3 = mod3(D1 * INVSQRT_A_MINUS_D);
    } else {
      D3 = D2;
    }
    if (isNegativeLE(X * zInv, P))
      Y = mod3(-Y);
    let s = mod3((Z - Y) * D3);
    if (isNegativeLE(s, P))
      s = mod3(-s);
    return Fp.toBytes(s);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(other) {
    this.assertSame(other);
    const { X: X1, Y: Y1 } = this.ep;
    const { X: X2, Y: Y2 } = other.ep;
    const mod3 = (n) => Fp.create(n);
    const one = mod3(X1 * Y2) === mod3(Y1 * X2);
    const two = mod3(Y1 * Y2) === mod3(X1 * X2);
    return one || two;
  }
  is0() {
    return this.equals(__RistrettoPoint.ZERO);
  }
};
_RistrettoPoint.BASE = /* @__PURE__ */ (() => new _RistrettoPoint(ed25519.Point.BASE))();
_RistrettoPoint.ZERO = /* @__PURE__ */ (() => new _RistrettoPoint(ed25519.Point.ZERO))();
_RistrettoPoint.Fp = /* @__PURE__ */ (() => Fp)();
_RistrettoPoint.Fn = /* @__PURE__ */ (() => Fn)();

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/utils.js
function isBytes2(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function anumber2(n) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("positive integer expected, got " + n);
}
function abytes2(b, ...lengths) {
  if (!isBytes2(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function aexists2(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput2(out, instance) {
  abytes2(out);
  const min = instance.outputLen;
  if (out.length < min) {
    throw new Error("digestInto() expects output buffer of length at least " + min);
  }
}
function u8(arr) {
  return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
}
function u322(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean2(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView2(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr2(word, shift) {
  return word << 32 - shift | word >>> shift;
}
var isLE2 = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
function byteSwap2(word) {
  return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
}
var swap8IfBE = isLE2 ? (n) => n : (n) => byteSwap2(n);
function byteSwap322(arr) {
  for (let i = 0; i < arr.length; i++) {
    arr[i] = byteSwap2(arr[i]);
  }
  return arr;
}
var swap32IfBE2 = isLE2 ? (u) => u : byteSwap322;
function utf8ToBytes2(str) {
  if (typeof str !== "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes2(data) {
  if (typeof data === "string")
    data = utf8ToBytes2(data);
  abytes2(data);
  return data;
}
var Hash2 = class {
};
function createHasher2(hashCons) {
  const hashC = (msg) => hashCons().update(toBytes2(msg)).digest();
  const tmp = hashCons();
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = () => hashCons();
  return hashC;
}
function createXOFer2(hashCons) {
  const hashC = (msg, opts) => hashCons(opts).update(toBytes2(msg)).digest();
  const tmp = hashCons({});
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.create = (opts) => hashCons(opts);
  return hashC;
}

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/_md.js
function setBigUint642(view, byteOffset, value, isLE3) {
  if (typeof view.setBigUint64 === "function")
    return view.setBigUint64(byteOffset, value, isLE3);
  const _32n3 = BigInt(32);
  const _u32_max = BigInt(4294967295);
  const wh = Number(value >> _32n3 & _u32_max);
  const wl = Number(value & _u32_max);
  const h = isLE3 ? 4 : 0;
  const l = isLE3 ? 0 : 4;
  view.setUint32(byteOffset + h, wh, isLE3);
  view.setUint32(byteOffset + l, wl, isLE3);
}
function Chi2(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj2(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD2 = class extends Hash2 {
  constructor(blockLen, outputLen, padOffset, isLE3) {
    super();
    this.finished = false;
    this.length = 0;
    this.pos = 0;
    this.destroyed = false;
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE3;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView2(this.buffer);
  }
  update(data) {
    aexists2(this);
    data = toBytes2(data);
    abytes2(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView2(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
      }
    }
    this.length += data.length;
    this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists2(this);
    aoutput2(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE3 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    clean2(this.buffer.subarray(pos));
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      pos = 0;
    }
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    setBigUint642(view, blockLen - 8, BigInt(this.length * 8), isLE3);
    this.process(view, 0);
    const oview = createView2(out);
    const len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const outLen = len / 4;
    const state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE3);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    to || (to = new this.constructor());
    to.set(...this.get());
    const { blockLen, buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (length % blockLen)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV2 = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/_u64.js
var U32_MASK642 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
var _32n2 = /* @__PURE__ */ BigInt(32);
function fromBig2(n, le = false) {
  if (le)
    return { h: Number(n & U32_MASK642), l: Number(n >> _32n2 & U32_MASK642) };
  return { h: Number(n >> _32n2 & U32_MASK642) | 0, l: Number(n & U32_MASK642) | 0 };
}

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/sha2.js
var SHA256_K2 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W2 = /* @__PURE__ */ new Uint32Array(64);
var SHA2562 = class extends HashMD2 {
  constructor(outputLen = 32) {
    super(64, outputLen, 8, false);
    this.A = SHA256_IV2[0] | 0;
    this.B = SHA256_IV2[1] | 0;
    this.C = SHA256_IV2[2] | 0;
    this.D = SHA256_IV2[3] | 0;
    this.E = SHA256_IV2[4] | 0;
    this.F = SHA256_IV2[5] | 0;
    this.G = SHA256_IV2[6] | 0;
    this.H = SHA256_IV2[7] | 0;
  }
  get() {
    const { A, B, C, D: D2, E, F: F2, G, H } = this;
    return [A, B, C, D2, E, F2, G, H];
  }
  // prettier-ignore
  set(A, B, C, D2, E, F2, G, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D2 | 0;
    this.E = E | 0;
    this.F = F2 | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W2[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W2[i - 15];
      const W2 = SHA256_W2[i - 2];
      const s0 = rotr2(W15, 7) ^ rotr2(W15, 18) ^ W15 >>> 3;
      const s1 = rotr2(W2, 17) ^ rotr2(W2, 19) ^ W2 >>> 10;
      SHA256_W2[i] = s1 + SHA256_W2[i - 7] + s0 + SHA256_W2[i - 16] | 0;
    }
    let { A, B, C, D: D2, E, F: F2, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr2(E, 6) ^ rotr2(E, 11) ^ rotr2(E, 25);
      const T1 = H + sigma1 + Chi2(E, F2, G) + SHA256_K2[i] + SHA256_W2[i] | 0;
      const sigma0 = rotr2(A, 2) ^ rotr2(A, 13) ^ rotr2(A, 22);
      const T2 = sigma0 + Maj2(A, B, C) | 0;
      H = G;
      G = F2;
      F2 = E;
      E = D2 + T1 | 0;
      D2 = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D2 = D2 + this.D | 0;
    E = E + this.E | 0;
    F2 = F2 + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D2, E, F2, G, H);
  }
  roundClean() {
    clean2(SHA256_W2);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean2(this.buffer);
  }
};
var sha2562 = /* @__PURE__ */ createHasher2(() => new SHA2562());

// packages/wallet-standard-pq/src/pda.ts
var BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
var BASE58_MAP = /* @__PURE__ */ new Map();
for (let i = 0; i < BASE58_ALPHABET.length; i++) {
  BASE58_MAP.set(BASE58_ALPHABET[i], i);
}
function encodeBase58(bytes) {
  if (bytes.length === 0) return "";
  let leadingZeros = 0;
  while (leadingZeros < bytes.length && bytes[leadingZeros] === 0) {
    leadingZeros++;
  }
  if (leadingZeros === bytes.length) {
    return "1".repeat(leadingZeros);
  }
  const digits = [0];
  for (let i = leadingZeros; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      const val = digits[j] * 256 + carry;
      digits[j] = val % 58;
      carry = Math.floor(val / 58);
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = Math.floor(carry / 58);
    }
  }
  let out = "1".repeat(leadingZeros);
  for (let i = digits.length - 1; i >= 0; i--) {
    out += BASE58_ALPHABET[digits[i]];
  }
  return out;
}
function decodeBase58(input) {
  if (input.length === 0) return new Uint8Array(0);
  let leadingOnes = 0;
  while (leadingOnes < input.length && input[leadingOnes] === "1") {
    leadingOnes++;
  }
  if (leadingOnes === input.length) {
    return new Uint8Array(leadingOnes);
  }
  const bytes = [0];
  for (let i = leadingOnes; i < input.length; i++) {
    const ch = input[i];
    const val = BASE58_MAP.get(ch);
    if (val === void 0) {
      throw new Error(`Invalid Base58 character "${ch}" at index ${i}`);
    }
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      const cur = bytes[j] * 58 + carry;
      bytes[j] = cur & 255;
      carry = cur >> 8;
    }
    while (carry > 0) {
      bytes.push(carry & 255);
      carry >>= 8;
    }
  }
  while (bytes.length > 0 && bytes[bytes.length - 1] === 0 && leadingOnes < input.length) {
    bytes.pop();
  }
  const result = new Uint8Array(leadingOnes + bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    result[leadingOnes + i] = bytes[bytes.length - 1 - i];
  }
  return result;
}
function concatBytes2(...arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}
function bytesEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}
function toAddressBytes(address) {
  const bytes = typeof address === "string" ? decodeBase58(address) : address;
  if (bytes.length !== 32) {
    throw new Error(`Expected 32-byte Solana address, got ${bytes.length} bytes`);
  }
  return bytes;
}
function isOnEd25519Curve(bytes) {
  if (bytes.length !== 32) return false;
  try {
    ed25519.ExtendedPoint.fromHex(bytes);
    return true;
  } catch {
    return false;
  }
}
function createProgramAddress(seeds, programId) {
  if (programId.length !== 32) {
    throw new Error(`Program ID must be 32 bytes, got ${programId.length}`);
  }
  if (seeds.length > 16) {
    throw new Error(`Max 16 PDA seeds allowed, got ${seeds.length}`);
  }
  for (let i = 0; i < seeds.length; i++) {
    if (seeds[i].length > 32) {
      throw new Error(`Seed ${i} exceeds 32 bytes (${seeds[i].length})`);
    }
  }
  const preimage = concatBytes2(...seeds, programId, PDA_MARKER);
  const candidate = sha2562(preimage);
  if (isOnEd25519Curve(candidate)) {
    throw new Error("Invalid seeds: derived address falls on the Ed25519 curve");
  }
  return candidate;
}
function findProgramAddress(seeds, programId) {
  for (let bump = 255; bump >= 0; bump--) {
    try {
      const address = createProgramAddress([...seeds, new Uint8Array([bump])], programId);
      return [address, bump];
    } catch {
    }
  }
  throw new Error("Unable to find a valid off-curve PDA bump");
}
function deriveTypedSignerAddress(scheme, publicKey, bump) {
  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Expected ${ED25519_PUBLIC_KEY_BYTES}-byte Ed25519 public key, got ${publicKey.length}`
      );
    }
    return {
      addressBytes: new Uint8Array(publicKey),
      address: encodeBase58(publicKey),
      bump: 0,
      isOffCurve: !isOnEd25519Curve(publicKey)
    };
  }
  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Expected ${ML_DSA_44_PUBLIC_KEY_BYTES}-byte ML-DSA-44 public key, got ${publicKey.length}`
      );
    }
    const pkHash = sha2562(publicKey);
    const baseSeeds = [TYPED_SIGNER_SEED, new Uint8Array([scheme]), pkHash];
    if (bump !== void 0) {
      if (!Number.isInteger(bump) || bump < 0 || bump > 255) {
        throw new Error(`Invalid PDA bump: ${bump}`);
      }
      const addressBytes2 = createProgramAddress(
        [...baseSeeds, new Uint8Array([bump])],
        SYSTEM_PROGRAM_ID_BYTES
      );
      return {
        addressBytes: addressBytes2,
        address: encodeBase58(addressBytes2),
        bump,
        isOffCurve: true
      };
    }
    const [addressBytes, foundBump] = findProgramAddress(baseSeeds, SYSTEM_PROGRAM_ID_BYTES);
    return {
      addressBytes,
      address: encodeBase58(addressBytes),
      bump: foundBump,
      isOffCurve: true
    };
  }
  throw new Error(`Unsupported signature scheme: ${String(scheme)}`);
}
function verifyTypedSignerAddress(address, scheme, publicKey, bump) {
  let expectedBytes;
  try {
    expectedBytes = toAddressBytes(address);
  } catch (err) {
    return { valid: false, reason: err.message };
  }
  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      return {
        valid: false,
        reason: `Invalid Ed25519 public key length: ${publicKey.length}`
      };
    }
    const matches = bytesEqual(expectedBytes, publicKey);
    return matches ? { valid: true, derivedAddress: encodeBase58(publicKey) } : {
      valid: false,
      reason: "Ed25519 public key does not match account address",
      derivedAddress: encodeBase58(publicKey)
    };
  }
  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      return {
        valid: false,
        reason: `Invalid ML-DSA-44 public key length: ${publicKey.length} (expected ${ML_DSA_44_PUBLIC_KEY_BYTES})`
      };
    }
    if (!Number.isInteger(bump) || bump < 0 || bump > 255) {
      return { valid: false, reason: `Invalid PDA bump: ${bump}` };
    }
    if (isOnEd25519Curve(expectedBytes)) {
      return {
        valid: false,
        reason: "ML-DSA-44 signer address violates SIMD-0759 off-curve PDA invariant"
      };
    }
    try {
      const derived = deriveTypedSignerAddress(scheme, publicKey, bump);
      if (!bytesEqual(expectedBytes, derived.addressBytes)) {
        return {
          valid: false,
          reason: "Derived ML-DSA-44 PDA does not match claimed account address",
          derivedAddress: derived.address
        };
      }
      return { valid: true, derivedAddress: derived.address };
    } catch (err) {
      return { valid: false, reason: err.message };
    }
  }
  return { valid: false, reason: `Unsupported signature scheme: ${String(scheme)}` };
}

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/_blake.js
function G1s(a, b, c, d, x) {
  a = a + b + x | 0;
  d = rotr2(d ^ a, 16);
  c = c + d | 0;
  b = rotr2(b ^ c, 12);
  return { a, b, c, d };
}
function G2s(a, b, c, d, x) {
  a = a + b + x | 0;
  d = rotr2(d ^ a, 8);
  c = c + d | 0;
  b = rotr2(b ^ c, 7);
  return { a, b, c, d };
}

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/blake2.js
var BLAKE2 = class extends Hash2 {
  constructor(blockLen, outputLen) {
    super();
    this.finished = false;
    this.destroyed = false;
    this.length = 0;
    this.pos = 0;
    anumber2(blockLen);
    anumber2(outputLen);
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.buffer = new Uint8Array(blockLen);
    this.buffer32 = u322(this.buffer);
  }
  update(data) {
    aexists2(this);
    data = toBytes2(data);
    abytes2(data);
    const { blockLen, buffer, buffer32 } = this;
    const len = data.length;
    const offset = data.byteOffset;
    const buf = data.buffer;
    for (let pos = 0; pos < len; ) {
      if (this.pos === blockLen) {
        swap32IfBE2(buffer32);
        this.compress(buffer32, 0, false);
        swap32IfBE2(buffer32);
        this.pos = 0;
      }
      const take = Math.min(blockLen - this.pos, len - pos);
      const dataOffset = offset + pos;
      if (take === blockLen && !(dataOffset % 4) && pos + take < len) {
        const data32 = new Uint32Array(buf, dataOffset, Math.floor((len - pos) / 4));
        swap32IfBE2(data32);
        for (let pos32 = 0; pos + blockLen < len; pos32 += buffer32.length, pos += blockLen) {
          this.length += blockLen;
          this.compress(data32, pos32, false);
        }
        swap32IfBE2(data32);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      this.length += take;
      pos += take;
    }
    return this;
  }
  digestInto(out) {
    aexists2(this);
    aoutput2(out, this);
    const { pos, buffer32 } = this;
    this.finished = true;
    clean2(this.buffer.subarray(pos));
    swap32IfBE2(buffer32);
    this.compress(buffer32, 0, true);
    swap32IfBE2(buffer32);
    const out32 = u322(out);
    this.get().forEach((v, i) => out32[i] = swap8IfBE(v));
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneInto(to) {
    const { buffer, length, finished, destroyed, outputLen, pos } = this;
    to || (to = new this.constructor({ dkLen: outputLen }));
    to.set(...this.get());
    to.buffer.set(buffer);
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    to.outputLen = outputLen;
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
function compress(s, offset, msg, rounds, v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15) {
  let j = 0;
  for (let i = 0; i < rounds; i++) {
    ({ a: v0, b: v4, c: v8, d: v12 } = G1s(v0, v4, v8, v12, msg[offset + s[j++]]));
    ({ a: v0, b: v4, c: v8, d: v12 } = G2s(v0, v4, v8, v12, msg[offset + s[j++]]));
    ({ a: v1, b: v5, c: v9, d: v13 } = G1s(v1, v5, v9, v13, msg[offset + s[j++]]));
    ({ a: v1, b: v5, c: v9, d: v13 } = G2s(v1, v5, v9, v13, msg[offset + s[j++]]));
    ({ a: v2, b: v6, c: v10, d: v14 } = G1s(v2, v6, v10, v14, msg[offset + s[j++]]));
    ({ a: v2, b: v6, c: v10, d: v14 } = G2s(v2, v6, v10, v14, msg[offset + s[j++]]));
    ({ a: v3, b: v7, c: v11, d: v15 } = G1s(v3, v7, v11, v15, msg[offset + s[j++]]));
    ({ a: v3, b: v7, c: v11, d: v15 } = G2s(v3, v7, v11, v15, msg[offset + s[j++]]));
    ({ a: v0, b: v5, c: v10, d: v15 } = G1s(v0, v5, v10, v15, msg[offset + s[j++]]));
    ({ a: v0, b: v5, c: v10, d: v15 } = G2s(v0, v5, v10, v15, msg[offset + s[j++]]));
    ({ a: v1, b: v6, c: v11, d: v12 } = G1s(v1, v6, v11, v12, msg[offset + s[j++]]));
    ({ a: v1, b: v6, c: v11, d: v12 } = G2s(v1, v6, v11, v12, msg[offset + s[j++]]));
    ({ a: v2, b: v7, c: v8, d: v13 } = G1s(v2, v7, v8, v13, msg[offset + s[j++]]));
    ({ a: v2, b: v7, c: v8, d: v13 } = G2s(v2, v7, v8, v13, msg[offset + s[j++]]));
    ({ a: v3, b: v4, c: v9, d: v14 } = G1s(v3, v4, v9, v14, msg[offset + s[j++]]));
    ({ a: v3, b: v4, c: v9, d: v14 } = G2s(v3, v4, v9, v14, msg[offset + s[j++]]));
  }
  return { v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15 };
}

// node_modules/.pnpm/@noble+hashes@1.8.2/node_modules/@noble/hashes/esm/blake3.js
var B3_Flags = {
  CHUNK_START: 1,
  CHUNK_END: 2,
  PARENT: 4,
  ROOT: 8,
  KEYED_HASH: 16,
  DERIVE_KEY_CONTEXT: 32,
  DERIVE_KEY_MATERIAL: 64
};
var B3_IV = SHA256_IV2.slice();
var B3_SIGMA = /* @__PURE__ */ (() => {
  const Id = Array.from({ length: 16 }, (_, i) => i);
  const permute = (arr) => [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8].map((i) => arr[i]);
  const res = [];
  for (let i = 0, v = Id; i < 7; i++, v = permute(v))
    res.push(...v);
  return Uint8Array.from(res);
})();
var BLAKE3 = class _BLAKE3 extends BLAKE2 {
  constructor(opts = {}, flags = 0) {
    super(64, opts.dkLen === void 0 ? 32 : opts.dkLen);
    this.chunkPos = 0;
    this.chunksDone = 0;
    this.flags = 0 | 0;
    this.stack = [];
    this.posOut = 0;
    this.bufferOut32 = new Uint32Array(16);
    this.chunkOut = 0;
    this.enableXOF = true;
    const { key, context } = opts;
    const hasContext = context !== void 0;
    if (key !== void 0) {
      if (hasContext)
        throw new Error('Only "key" or "context" can be specified at same time');
      const k = Uint8Array.from(toBytes2(key));
      abytes2(k, 32);
      this.IV = u322(k);
      swap32IfBE2(this.IV);
      this.flags = flags | B3_Flags.KEYED_HASH;
    } else if (hasContext) {
      const ctx = toBytes2(context);
      const contextKey = new _BLAKE3({ dkLen: 32 }, B3_Flags.DERIVE_KEY_CONTEXT).update(ctx).digest();
      this.IV = u322(contextKey);
      swap32IfBE2(this.IV);
      this.flags = flags | B3_Flags.DERIVE_KEY_MATERIAL;
    } else {
      this.IV = B3_IV.slice();
      this.flags = flags;
    }
    this.state = this.IV.slice();
    this.bufferOut = u8(this.bufferOut32);
  }
  // Unused
  get() {
    return [];
  }
  set() {
  }
  b2Compress(counter, flags, buf, bufPos = 0) {
    const { state: s, pos } = this;
    const { h, l } = fromBig2(BigInt(counter), true);
    const { v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15 } = compress(B3_SIGMA, bufPos, buf, 7, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], B3_IV[0], B3_IV[1], B3_IV[2], B3_IV[3], h, l, pos, flags);
    s[0] = v0 ^ v8;
    s[1] = v1 ^ v9;
    s[2] = v2 ^ v10;
    s[3] = v3 ^ v11;
    s[4] = v4 ^ v12;
    s[5] = v5 ^ v13;
    s[6] = v6 ^ v14;
    s[7] = v7 ^ v15;
  }
  compress(buf, bufPos = 0, isLast = false) {
    let flags = this.flags;
    if (!this.chunkPos)
      flags |= B3_Flags.CHUNK_START;
    if (this.chunkPos === 15 || isLast)
      flags |= B3_Flags.CHUNK_END;
    if (!isLast)
      this.pos = this.blockLen;
    this.b2Compress(this.chunksDone, flags, buf, bufPos);
    this.chunkPos += 1;
    if (this.chunkPos === 16 || isLast) {
      let chunk = this.state;
      this.state = this.IV.slice();
      for (let last, chunks = this.chunksDone + 1; isLast || !(chunks & 1); chunks >>= 1) {
        if (!(last = this.stack.pop()))
          break;
        this.buffer32.set(last, 0);
        this.buffer32.set(chunk, 8);
        this.pos = this.blockLen;
        this.b2Compress(0, this.flags | B3_Flags.PARENT, this.buffer32, 0);
        chunk = this.state;
        this.state = this.IV.slice();
      }
      this.chunksDone++;
      this.chunkPos = 0;
      this.stack.push(chunk);
    }
    this.pos = 0;
  }
  _cloneInto(to) {
    to = super._cloneInto(to);
    const { IV, flags, state, chunkPos, posOut, chunkOut, stack, chunksDone } = this;
    to.state.set(state.slice());
    to.stack = stack.map((i) => Uint32Array.from(i));
    to.IV.set(IV);
    to.flags = flags;
    to.chunkPos = chunkPos;
    to.chunksDone = chunksDone;
    to.posOut = posOut;
    to.chunkOut = chunkOut;
    to.enableXOF = this.enableXOF;
    to.bufferOut32.set(this.bufferOut32);
    return to;
  }
  destroy() {
    this.destroyed = true;
    clean2(this.state, this.buffer32, this.IV, this.bufferOut32);
    clean2(...this.stack);
  }
  // Same as b2Compress, but doesn't modify state and returns 16 u32 array (instead of 8)
  b2CompressOut() {
    const { state: s, pos, flags, buffer32, bufferOut32: out32 } = this;
    const { h, l } = fromBig2(BigInt(this.chunkOut++));
    swap32IfBE2(buffer32);
    const { v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15 } = compress(B3_SIGMA, 0, buffer32, 7, s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], B3_IV[0], B3_IV[1], B3_IV[2], B3_IV[3], l, h, pos, flags);
    out32[0] = v0 ^ v8;
    out32[1] = v1 ^ v9;
    out32[2] = v2 ^ v10;
    out32[3] = v3 ^ v11;
    out32[4] = v4 ^ v12;
    out32[5] = v5 ^ v13;
    out32[6] = v6 ^ v14;
    out32[7] = v7 ^ v15;
    out32[8] = s[0] ^ v8;
    out32[9] = s[1] ^ v9;
    out32[10] = s[2] ^ v10;
    out32[11] = s[3] ^ v11;
    out32[12] = s[4] ^ v12;
    out32[13] = s[5] ^ v13;
    out32[14] = s[6] ^ v14;
    out32[15] = s[7] ^ v15;
    swap32IfBE2(buffer32);
    swap32IfBE2(out32);
    this.posOut = 0;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = true;
    clean2(this.buffer.subarray(this.pos));
    let flags = this.flags | B3_Flags.ROOT;
    if (this.stack.length) {
      flags |= B3_Flags.PARENT;
      swap32IfBE2(this.buffer32);
      this.compress(this.buffer32, 0, true);
      swap32IfBE2(this.buffer32);
      this.chunksDone = 0;
      this.pos = this.blockLen;
    } else {
      flags |= (!this.chunkPos ? B3_Flags.CHUNK_START : 0) | B3_Flags.CHUNK_END;
    }
    this.flags = flags;
    this.b2CompressOut();
  }
  writeInto(out) {
    aexists2(this, false);
    abytes2(out);
    this.finish();
    const { blockLen, bufferOut } = this;
    for (let pos = 0, len = out.length; pos < len; ) {
      if (this.posOut >= blockLen)
        this.b2CompressOut();
      const take = Math.min(blockLen - this.posOut, len - pos);
      out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
      this.posOut += take;
      pos += take;
    }
    return out;
  }
  xofInto(out) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible after digest call");
    return this.writeInto(out);
  }
  xof(bytes) {
    anumber2(bytes);
    return this.xofInto(new Uint8Array(bytes));
  }
  digestInto(out) {
    aoutput2(out, this);
    if (this.finished)
      throw new Error("digest() was already called");
    this.enableXOF = false;
    this.writeInto(out);
    this.destroy();
    return out;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
};
var blake3 = /* @__PURE__ */ createXOFer2((opts) => new BLAKE3(opts));

// packages/wallet-standard-pq/src/txv2.ts
function encodeConfigMask(config) {
  let mask = 0;
  if (config.priorityFee !== void 0) mask |= CONFIG_MASK_PRIORITY_FEE;
  if (config.computeUnitLimit !== void 0) mask |= CONFIG_MASK_COMPUTE_UNIT_LIMIT;
  if (config.loadedAccountsDataSizeLimit !== void 0) {
    mask |= CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE;
  }
  if (config.heapSize !== void 0) mask |= CONFIG_MASK_HEAP_SIZE;
  return mask >>> 0;
}
function computeConfigValuesSize(config) {
  let size = 0;
  if (config.priorityFee !== void 0) size += 8;
  if (config.computeUnitLimit !== void 0) size += 4;
  if (config.loadedAccountsDataSizeLimit !== void 0) size += 4;
  if (config.heapSize !== void 0) size += 4;
  return size;
}
function bytesToHex2(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}
var MAX_U32 = 4294967295;
var MAX_U64 = 0xffffffffffffffffn;
function assertUintRange(value, min, max, label) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be an integer in [${min}, ${max}], got ${value}`);
  }
}
function validateHeaderAndCounts(header, numAddresses, numInstructions) {
  assertUintRange(header.numRequiredSignatures, 0, 255, "header.numRequiredSignatures");
  assertUintRange(header.numReadonlySignedAccounts, 0, 255, "header.numReadonlySignedAccounts");
  assertUintRange(header.numReadonlyUnsignedAccounts, 0, 255, "header.numReadonlyUnsignedAccounts");
  if (header.numRequiredSignatures < 1) {
    throw new Error(
      `V2 message must require at least 1 signature (got ${header.numRequiredSignatures})`
    );
  }
  if (header.numRequiredSignatures > MAX_TX_V2_SIGNATURES) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_SIGNATURES} required signatures, got ${header.numRequiredSignatures}`
    );
  }
  if (numAddresses > MAX_TX_V2_ACCOUNTS) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_ACCOUNTS} account keys, got ${numAddresses}`
    );
  }
  if (numInstructions > MAX_TX_V2_INSTRUCTIONS) {
    throw new Error(
      `V2 message supports at most ${MAX_TX_V2_INSTRUCTIONS} instructions, got ${numInstructions}`
    );
  }
  if (header.numRequiredSignatures > numAddresses) {
    throw new Error(
      `numRequiredSignatures (${header.numRequiredSignatures}) exceeds accountKeys length (${numAddresses})`
    );
  }
  if (header.numReadonlySignedAccounts >= header.numRequiredSignatures) {
    throw new Error(
      `numReadonlySignedAccounts (${header.numReadonlySignedAccounts}) must be less than numRequiredSignatures (${header.numRequiredSignatures}); fee payer must be writable`
    );
  }
  if (header.numRequiredSignatures + header.numReadonlyUnsignedAccounts > numAddresses) {
    throw new Error(
      `Header account counts (${header.numRequiredSignatures} required signers + ${header.numReadonlyUnsignedAccounts} readonly unsigned) exceed accountKeys length (${numAddresses})`
    );
  }
}
function validateMessageV2(message) {
  if (message.lifetimeSpecifier.length !== 32) {
    throw new Error(
      `lifetimeSpecifier must be 32 bytes, got ${message.lifetimeSpecifier.length}`
    );
  }
  validateHeaderAndCounts(
    message.header,
    message.accountKeys.length,
    message.instructions.length
  );
  const seenKeys = /* @__PURE__ */ new Set();
  for (let i = 0; i < message.accountKeys.length; i++) {
    const key = message.accountKeys[i];
    if (key.length !== 32) {
      throw new Error(`Account key ${i} must be 32 bytes`);
    }
    const keyHex = bytesToHex2(key);
    if (seenKeys.has(keyHex)) {
      throw new Error(`Duplicate account key at index ${i}: ${encodeBase58(key)}`);
    }
    seenKeys.add(keyHex);
  }
  if (message.config.priorityFee !== void 0) {
    if (typeof message.config.priorityFee !== "bigint" || message.config.priorityFee < 0n || message.config.priorityFee > MAX_U64) {
      throw new Error(
        `priorityFee must be a u64 bigint in [0, ${MAX_U64}], got ${String(message.config.priorityFee)}`
      );
    }
  }
  if (message.config.computeUnitLimit !== void 0) {
    assertUintRange(message.config.computeUnitLimit, 0, MAX_U32, "config.computeUnitLimit");
  }
  if (message.config.loadedAccountsDataSizeLimit !== void 0) {
    assertUintRange(
      message.config.loadedAccountsDataSizeLimit,
      0,
      MAX_U32,
      "config.loadedAccountsDataSizeLimit"
    );
  }
  if (message.config.heapSize !== void 0) {
    assertUintRange(message.config.heapSize, 0, MAX_U32, "config.heapSize");
    if (message.config.heapSize % TX_V2_HEAP_SIZE_ALIGNMENT !== 0) {
      throw new Error(`heapSize must be a multiple of ${TX_V2_HEAP_SIZE_ALIGNMENT}`);
    }
  }
  const numAddresses = message.accountKeys.length;
  for (let ixIdx = 0; ixIdx < message.instructions.length; ixIdx++) {
    const ix = message.instructions[ixIdx];
    if (!Number.isInteger(ix.programIdIndex) || ix.programIdIndex < 0 || ix.programIdIndex >= numAddresses) {
      throw new Error(
        `Instruction ${ixIdx} programIdIndex (${ix.programIdIndex}) is out of range for ${numAddresses} account keys`
      );
    }
    if (ix.programIdIndex === 0) {
      throw new Error(
        `Instruction ${ixIdx} cannot use fee payer (index 0) as programIdIndex`
      );
    }
    if (ix.accountKeyIndexes.length > 255) {
      throw new Error("Instruction accountKeyIndexes exceeds u8 max (255)");
    }
    if (ix.data.length > 65535) {
      throw new Error("Instruction data exceeds u16 max (65535)");
    }
    for (let j = 0; j < ix.accountKeyIndexes.length; j++) {
      const accIdx = ix.accountKeyIndexes[j];
      if (!Number.isInteger(accIdx) || accIdx < 0 || accIdx >= numAddresses) {
        throw new Error(
          `Instruction ${ixIdx} account key index (${accIdx}) is out of range for ${numAddresses} account keys`
        );
      }
    }
  }
}
function serializeMessageV2(message) {
  validateMessageV2(message);
  const fixedHeaderSize = 1 + 3 + 4 + 32 + 1 + 1;
  const keysSize = message.accountKeys.length * 32;
  const configSize = computeConfigValuesSize(message.config);
  let ixHeadersSize = 0;
  let ixBodiesSize = 0;
  for (const ix of message.instructions) {
    ixHeadersSize += 4;
    ixBodiesSize += ix.accountKeyIndexes.length + ix.data.length;
  }
  const totalSize = fixedHeaderSize + keysSize + configSize + ixHeadersSize + ixBodiesSize;
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  let offset = 0;
  out[offset++] = V2_MESSAGE_PREFIX;
  out[offset++] = message.header.numRequiredSignatures & 255;
  out[offset++] = message.header.numReadonlySignedAccounts & 255;
  out[offset++] = message.header.numReadonlyUnsignedAccounts & 255;
  view.setUint32(offset, encodeConfigMask(message.config), true);
  offset += 4;
  out.set(message.lifetimeSpecifier, offset);
  offset += 32;
  out[offset++] = message.instructions.length;
  out[offset++] = message.accountKeys.length;
  for (const key of message.accountKeys) {
    out.set(key, offset);
    offset += 32;
  }
  if (message.config.priorityFee !== void 0) {
    view.setBigUint64(offset, message.config.priorityFee, true);
    offset += 8;
  }
  if (message.config.computeUnitLimit !== void 0) {
    view.setUint32(offset, message.config.computeUnitLimit, true);
    offset += 4;
  }
  if (message.config.loadedAccountsDataSizeLimit !== void 0) {
    view.setUint32(offset, message.config.loadedAccountsDataSizeLimit, true);
    offset += 4;
  }
  if (message.config.heapSize !== void 0) {
    view.setUint32(offset, message.config.heapSize, true);
    offset += 4;
  }
  for (const ix of message.instructions) {
    out[offset++] = ix.programIdIndex & 255;
    out[offset++] = ix.accountKeyIndexes.length & 255;
    view.setUint16(offset, ix.data.length, true);
    offset += 2;
  }
  for (const ix of message.instructions) {
    out.set(ix.accountKeyIndexes, offset);
    offset += ix.accountKeyIndexes.length;
    out.set(ix.data, offset);
    offset += ix.data.length;
  }
  return out;
}
function deserializeMessageV2(bytes, startOffset = 0) {
  if (!Number.isInteger(startOffset) || startOffset < 0 || startOffset > bytes.length) {
    throw new Error(`Invalid startOffset: ${startOffset}`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = startOffset;
  if (bytes.length - offset < 42) {
    throw new Error("Truncated V2 message header");
  }
  const prefix = bytes[offset++];
  if (prefix !== V2_MESSAGE_PREFIX) {
    throw new Error(`Expected V2 prefix 0x82, got 0x${prefix.toString(16)}`);
  }
  const header = {
    numRequiredSignatures: bytes[offset++],
    numReadonlySignedAccounts: bytes[offset++],
    numReadonlyUnsignedAccounts: bytes[offset++]
  };
  const mask = view.getUint32(offset, true);
  offset += 4;
  if ((mask | CONFIG_MASK_KNOWN_BITS) >>> 0 !== CONFIG_MASK_KNOWN_BITS) {
    throw new Error(`Unknown TransactionConfigMask bits: 0x${mask.toString(16)}`);
  }
  const pfBits = mask & CONFIG_MASK_PRIORITY_FEE;
  if (pfBits !== 0 && pfBits !== CONFIG_MASK_PRIORITY_FEE) {
    throw new Error("Invalid priority fee config mask bits (both bits 0-1 must be set)");
  }
  const lifetimeSpecifier = bytes.slice(offset, offset + 32);
  offset += 32;
  const numInstructions = bytes[offset++];
  const numAddresses = bytes[offset++];
  validateHeaderAndCounts(header, numAddresses, numInstructions);
  const keysEnd = offset + numAddresses * 32;
  if (keysEnd > bytes.length) {
    throw new Error("Truncated V2 message account keys");
  }
  const accountKeys = [];
  for (let i = 0; i < numAddresses; i++) {
    accountKeys.push(bytes.slice(offset, offset + 32));
    offset += 32;
  }
  let priorityFee;
  let computeUnitLimit;
  let loadedAccountsDataSizeLimit;
  let heapSize;
  if ((mask & CONFIG_MASK_PRIORITY_FEE) === CONFIG_MASK_PRIORITY_FEE) {
    if (offset + 8 > bytes.length) throw new Error("Truncated priorityFee config");
    priorityFee = view.getBigUint64(offset, true);
    offset += 8;
  }
  if ((mask & CONFIG_MASK_COMPUTE_UNIT_LIMIT) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated computeUnitLimit config");
    computeUnitLimit = view.getUint32(offset, true);
    offset += 4;
  }
  if ((mask & CONFIG_MASK_LOADED_ACCOUNTS_DATA_SIZE) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated loadedAccountsDataSizeLimit config");
    loadedAccountsDataSizeLimit = view.getUint32(offset, true);
    offset += 4;
  }
  if ((mask & CONFIG_MASK_HEAP_SIZE) !== 0) {
    if (offset + 4 > bytes.length) throw new Error("Truncated heapSize config");
    heapSize = view.getUint32(offset, true);
    offset += 4;
  }
  const ixMeta = [];
  if (offset + numInstructions * 4 > bytes.length) {
    throw new Error("Truncated V2 instruction headers");
  }
  for (let i = 0; i < numInstructions; i++) {
    const programIdIndex = bytes[offset++];
    const numAccounts = bytes[offset++];
    const dataLen = view.getUint16(offset, true);
    offset += 2;
    ixMeta.push({ programIdIndex, numAccounts, dataLen });
  }
  const instructions = [];
  for (const meta of ixMeta) {
    if (offset + meta.numAccounts + meta.dataLen > bytes.length) {
      throw new Error("Truncated V2 instruction body");
    }
    const accountKeyIndexes = bytes.slice(offset, offset + meta.numAccounts);
    offset += meta.numAccounts;
    const data = bytes.slice(offset, offset + meta.dataLen);
    offset += meta.dataLen;
    instructions.push({
      programIdIndex: meta.programIdIndex,
      accountKeyIndexes,
      data
    });
  }
  const message = {
    header,
    config: { priorityFee, computeUnitLimit, loadedAccountsDataSizeLimit, heapSize },
    lifetimeSpecifier,
    accountKeys,
    instructions
  };
  validateMessageV2(message);
  return {
    message,
    bytesRead: offset - startOffset
  };
}
function serializeTypedSignature(entry) {
  if (entry.scheme === SIGNATURE_SCHEME_ED25519) {
    if (entry.signature.length !== ED25519_SIGNATURE_BYTES) {
      throw new Error(
        `Invalid Ed25519 signature length: ${entry.signature.length} (expected 64)`
      );
    }
    const out = new Uint8Array(ED25519_TYPED_SLOT_BYTES);
    out[0] = SIGNATURE_SCHEME_ED25519;
    out.set(entry.signature, 1);
    return out;
  }
  if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (!Number.isInteger(entry.bump) || entry.bump < 0 || entry.bump > 255) {
      throw new Error(`Invalid ML-DSA-44 bump: ${entry.bump}`);
    }
    if (entry.publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
      throw new Error(
        `Invalid ML-DSA-44 publicKey length: ${entry.publicKey.length} (expected 1312)`
      );
    }
    if (entry.signature.length !== ML_DSA_44_SIGNATURE_BYTES) {
      throw new Error(
        `Invalid ML-DSA-44 signature length: ${entry.signature.length} (expected 2420)`
      );
    }
    const out = new Uint8Array(ML_DSA_44_TYPED_SLOT_BYTES);
    out[0] = SIGNATURE_SCHEME_ML_DSA_44;
    out[1] = entry.bump & 255;
    out.set(entry.publicKey, 2);
    out.set(entry.signature, 2 + ML_DSA_44_PUBLIC_KEY_BYTES);
    return out;
  }
  throw new Error(`Unsupported signature scheme: ${String(entry.scheme)}`);
}
function deserializeTypedSignature(bytes, startOffset = 0) {
  if (!Number.isInteger(startOffset) || startOffset < 0 || startOffset >= bytes.length) {
    throw new Error("Truncated typed signature: missing scheme byte");
  }
  const scheme = bytes[startOffset];
  if (scheme === SIGNATURE_SCHEME_ED25519) {
    if (startOffset + ED25519_TYPED_SLOT_BYTES > bytes.length) {
      throw new Error("Truncated Ed25519 typed signature");
    }
    const signature = bytes.slice(startOffset + 1, startOffset + ED25519_TYPED_SLOT_BYTES);
    return {
      entry: {
        scheme: SIGNATURE_SCHEME_ED25519,
        bump: 0,
        publicKey: new Uint8Array(0),
        signature
      },
      bytesRead: ED25519_TYPED_SLOT_BYTES
    };
  }
  if (scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    if (startOffset + ML_DSA_44_TYPED_SLOT_BYTES > bytes.length) {
      throw new Error("Truncated ML-DSA-44 typed signature");
    }
    const bump = bytes[startOffset + 1];
    const pkStart = startOffset + 2;
    const sigStart = pkStart + ML_DSA_44_PUBLIC_KEY_BYTES;
    const publicKey = bytes.slice(pkStart, sigStart);
    const signature = bytes.slice(sigStart, sigStart + ML_DSA_44_SIGNATURE_BYTES);
    return {
      entry: {
        scheme: SIGNATURE_SCHEME_ML_DSA_44,
        bump,
        publicKey,
        signature
      },
      bytesRead: ML_DSA_44_TYPED_SLOT_BYTES
    };
  }
  throw new Error(`Unknown signature scheme discriminant: 0x${scheme.toString(16)}`);
}
var TX_MESSAGE_HASH_PREFIX = new TextEncoder().encode("solana-tx-message-v1");
function computeTransactionV2Id(serializedMessageV2) {
  return blake3.create().update(TX_MESSAGE_HASH_PREFIX).update(serializedMessageV2).digest();
}
function validateTypedSignatureSignerBinding(entry, signerAddressBytes, slotIndex) {
  if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
    const addrCheck = verifyTypedSignerAddress(
      signerAddressBytes,
      SIGNATURE_SCHEME_ML_DSA_44,
      entry.publicKey,
      entry.bump
    );
    if (!addrCheck.valid) {
      throw new Error(
        `Signature slot ${slotIndex}: ${addrCheck.reason ?? "ML-DSA-44 public key does not derive signer address"}`
      );
    }
  }
}
function serializeTransactionV2(tx, options) {
  const msgBytes = serializeMessageV2(tx.message);
  if (tx.signatures.length !== tx.message.header.numRequiredSignatures) {
    throw new Error(
      `Signature count (${tx.signatures.length}) must equal numRequiredSignatures (${tx.message.header.numRequiredSignatures})`
    );
  }
  const sigChunks = tx.signatures.map((s, i) => {
    validateTypedSignatureSignerBinding(s, tx.message.accountKeys[i], i);
    return serializeTypedSignature(s);
  });
  let total = msgBytes.length;
  for (const chunk of sigChunks) total += chunk.length;
  if (!options?.allowOversize && total > MAX_TX_V2_SIZE) {
    throw new Error(
      `Serialized TxV2 size (${total} B) exceeds SIMD-0742 limit (${MAX_TX_V2_SIZE} B)`
    );
  }
  const out = new Uint8Array(total);
  out.set(msgBytes, 0);
  let offset = msgBytes.length;
  for (const chunk of sigChunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}
function deserializeTransactionV2Internal(bytes, options) {
  if (!options?.allowOversize && bytes.length > MAX_TX_V2_SIZE) {
    throw new Error(
      `Serialized TxV2 size (${bytes.length} B) exceeds SIMD-0742 limit (${MAX_TX_V2_SIZE} B)`
    );
  }
  const { message, bytesRead: msgBytesLen } = deserializeMessageV2(bytes, 0);
  let offset = msgBytesLen;
  const signatures = [];
  for (let i = 0; i < message.header.numRequiredSignatures; i++) {
    const { entry, bytesRead } = deserializeTypedSignature(bytes, offset);
    validateTypedSignatureSignerBinding(entry, message.accountKeys[i], i);
    signatures.push(entry);
    offset += bytesRead;
  }
  if (offset !== bytes.length) {
    throw new Error(
      `Trailing bytes in TxV2 wire payload: consumed ${offset} B of ${bytes.length} B`
    );
  }
  return {
    transaction: { message, signatures },
    messageBytes: msgBytesLen
  };
}
function deserializeTransactionV2(bytes, options) {
  return deserializeTransactionV2Internal(bytes, options).transaction;
}
function inspectTransactionV2Bytes(wireBytes, options) {
  const { transaction: tx, messageBytes } = deserializeTransactionV2Internal(wireBytes, options);
  const { message } = tx;
  const txid = computeTransactionV2Id(wireBytes.subarray(0, messageBytes));
  const accountKeysBytes = message.accountKeys.length * 32;
  const configValuesBytes = computeConfigValuesSize(message.config);
  const instructionHeadersBytes = message.instructions.length * 4;
  let instructionBodiesBytes = 0;
  for (const ix of message.instructions) {
    instructionBodiesBytes += ix.accountKeyIndexes.length + ix.data.length;
  }
  const signatureSlots = [];
  let offset = messageBytes;
  for (let i = 0; i < tx.signatures.length; i++) {
    const sig = tx.signatures[i];
    const slotBytes = sig.scheme === SIGNATURE_SCHEME_ED25519 ? ED25519_TYPED_SLOT_BYTES : ML_DSA_44_TYPED_SLOT_BYTES;
    const signerKey = message.accountKeys[i];
    signatureSlots.push({
      index: i,
      signerAddress: signerKey ? encodeBase58(signerKey) : "(missing)",
      scheme: sig.scheme,
      schemeName: sig.scheme === SIGNATURE_SCHEME_ED25519 ? "ed25519" : "ml-dsa-44",
      offset,
      bytes: slotBytes,
      bump: sig.bump,
      inlinePublicKeyBytes: sig.publicKey.length,
      signatureBytes: sig.signature.length
    });
    offset += slotBytes;
  }
  return {
    totalBytes: wireBytes.length,
    maxTxV2Bytes: MAX_TX_V2_SIZE,
    remainingUnder8KB: MAX_TX_V2_SIZE - wireBytes.length,
    messageBytes,
    signaturesBytes: wireBytes.length - messageBytes,
    txidHex: bytesToHex2(txid),
    sections: {
      prefixBytes: 1,
      headerBytes: 3,
      configMaskBytes: 4,
      lifetimeSpecifierBytes: 32,
      countsBytes: 2,
      accountKeysBytes,
      configValuesBytes,
      instructionHeadersBytes,
      instructionBodiesBytes
    },
    signatureSlots
  };
}
function verifyTransactionV2Signatures(tx) {
  const numRequired = tx.message.header.numRequiredSignatures;
  if (!Number.isInteger(numRequired) || numRequired < 1) {
    return {
      valid: false,
      reason: `V2 transaction must require at least 1 signature (got ${numRequired})`,
      results: []
    };
  }
  if (tx.signatures.length === 0) {
    return {
      valid: false,
      reason: `V2 transaction must carry at least 1 signature (got 0, required ${numRequired})`,
      results: []
    };
  }
  let msgBytes;
  try {
    msgBytes = serializeMessageV2(tx.message);
  } catch (err) {
    return {
      valid: false,
      reason: err instanceof Error ? err.message : String(err),
      results: []
    };
  }
  const results = [];
  let allValid = tx.signatures.length === numRequired;
  let failureReason = allValid ? void 0 : `Signature count (${tx.signatures.length}) does not match numRequiredSignatures (${numRequired})`;
  for (let i = 0; i < tx.signatures.length; i++) {
    const entry = tx.signatures[i];
    const signerAddressBytes = tx.message.accountKeys[i];
    if (!signerAddressBytes) {
      allValid = false;
      const reason = "Missing signer account key in message.accountKeys";
      failureReason ??= reason;
      results.push({
        index: i,
        address: "(missing)",
        scheme: entry.scheme,
        valid: false,
        reason
      });
      continue;
    }
    const address = encodeBase58(signerAddressBytes);
    if (entry.scheme === SIGNATURE_SCHEME_ED25519) {
      let ok = false;
      try {
        ok = ed25519.verify(entry.signature, msgBytes, signerAddressBytes, { zip215: false });
      } catch {
        ok = false;
      }
      const reason = ok ? void 0 : "Ed25519 signature verification failed";
      if (!ok) {
        allValid = false;
        failureReason ??= reason;
      }
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: ok,
        reason
      });
    } else if (entry.scheme === SIGNATURE_SCHEME_ML_DSA_44) {
      const addrCheck = verifyTypedSignerAddress(
        signerAddressBytes,
        SIGNATURE_SCHEME_ML_DSA_44,
        entry.publicKey,
        entry.bump
      );
      if (!addrCheck.valid) {
        allValid = false;
        failureReason ??= addrCheck.reason;
        results.push({
          index: i,
          address,
          scheme: entry.scheme,
          valid: false,
          reason: addrCheck.reason
        });
        continue;
      }
      let ok = false;
      try {
        ok = mlDsa44Verify(entry.publicKey, msgBytes, entry.signature, signerAddressBytes);
      } catch {
        ok = false;
      }
      const reason = ok ? void 0 : "FIPS 204 ML-DSA-44 signature verification failed";
      if (!ok) {
        allValid = false;
        failureReason ??= reason;
      }
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: ok,
        reason
      });
    } else {
      allValid = false;
      const reason = `Unsupported signature scheme: ${String(entry.scheme)}`;
      failureReason ??= reason;
      results.push({
        index: i,
        address,
        scheme: entry.scheme,
        valid: false,
        reason
      });
    }
  }
  return allValid ? { valid: true, results } : { valid: false, reason: failureReason, results };
}

// packages/wallet-standard-pq/src/referenceWallet.ts
var DEFAULT_CHAINS = [
  "solana:mainnet",
  "solana:devnet",
  "solana:edgenet",
  "solana:localnet"
];
var DEFAULT_FEATURES = [
  StandardConnect,
  StandardDisconnect,
  SolanaSignTypedTransaction,
  SolanaSignTypedMessage,
  SolanaSignIn
];
function generateMlDsa44Keypair(seed, label) {
  const { publicKey, secretKey } = mlDsa44Keygen(seed);
  const derived = deriveTypedSignerAddress(SIGNATURE_SCHEME_ML_DSA_44, publicKey);
  return {
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    signatureType: "ml-dsa-44",
    publicKey,
    secretKey,
    addressBytes: derived.addressBytes,
    address: derived.address,
    bump: derived.bump,
    label: label ?? "ML-DSA-44 PQ Account"
  };
}
function generateEd25519Keypair(seed, label) {
  const secretKey = seed ? new Uint8Array(seed) : ed25519.utils.randomPrivateKey();
  const publicKey = ed25519.getPublicKey(secretKey);
  const derived = deriveTypedSignerAddress(SIGNATURE_SCHEME_ED25519, publicKey);
  return {
    schemeId: SIGNATURE_SCHEME_ED25519,
    signatureType: "ed25519",
    publicKey,
    secretKey,
    addressBytes: derived.addressBytes,
    address: derived.address,
    bump: 0,
    label: label ?? "Ed25519 Account"
  };
}
function formatDefaultSignInText(input, address) {
  const domain = input.domain ?? "pq.vardek.xyz";
  const lines = [`${domain} wants you to sign in with your Solana account:`, address];
  if (input.statement) {
    lines.push("", input.statement);
  }
  const fields = [];
  if (input.uri) fields.push(`URI: ${input.uri}`);
  if (input.version) fields.push(`Version: ${input.version}`);
  if (input.chainId) fields.push(`Chain ID: ${input.chainId}`);
  if (input.nonce) fields.push(`Nonce: ${input.nonce}`);
  if (input.issuedAt) fields.push(`Issued At: ${input.issuedAt}`);
  if (input.expirationTime) fields.push(`Expiration Time: ${input.expirationTime}`);
  if (input.notBefore) fields.push(`Not Before: ${input.notBefore}`);
  if (input.requestId) fields.push(`Request ID: ${input.requestId}`);
  if (input.resources && input.resources.length > 0) {
    fields.push("Resources:");
    for (const r of input.resources) fields.push(`- ${r}`);
  }
  if (fields.length > 0) {
    lines.push("", ...fields);
  }
  return lines.join("\n");
}
var ReferencePqWallet = class _ReferencePqWallet {
  version = "1.0.0";
  name;
  icon;
  chains;
  supportedSignatureSchemes = ["ed25519", "ml-dsa-44"];
  features;
  keypairs = /* @__PURE__ */ new Map();
  connected = false;
  constructor(options) {
    this.name = options.name ?? "Reference PQ Wallet";
    this.icon = options.icon ?? "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNiIgZmlsbD0iIzBmMTcyYSIvPjx0ZXh0IHg9IjUiIHk9IjIxIiBmaWxsPSIjMzhkOWE5IiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjE0Ij5QUTwvdGV4dD48L3N2Zz4=";
    this.chains = options.chains ?? DEFAULT_CHAINS;
    for (const kp of options.keypairs) {
      this.keypairs.set(kp.address, kp);
    }
    this.features = {
      [StandardConnect]: {
        version: "1.0.0",
        connect: async () => {
          this.connected = true;
          return { accounts: this.accounts };
        }
      },
      [StandardDisconnect]: {
        version: "1.0.0",
        disconnect: async () => {
          this.connected = false;
        }
      },
      [SolanaSignTypedTransaction]: {
        version: "1.0.0",
        supportedTransactionVersions: ["legacy", 0, 1, 2],
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signTypedTransaction: async (...inputs) => this.handleSignTypedTransactions(inputs)
      },
      [SolanaSignTypedMessage]: {
        version: "1.0.0",
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signTypedMessage: async (...inputs) => this.handleSignTypedMessages(inputs)
      },
      [SolanaSignIn]: {
        version: "1.1.0",
        supportedSignatureSchemes: [SIGNATURE_SCHEME_ED25519, SIGNATURE_SCHEME_ML_DSA_44],
        signIn: async (...inputs) => this.handleSignIn(inputs)
      }
    };
  }
  static create(options) {
    const keypairs = [generateMlDsa44Keypair(options?.mlDsa44Seed)];
    if (options?.includeEd25519 !== false) {
      keypairs.push(generateEd25519Keypair(options?.ed25519Seed));
    }
    return new _ReferencePqWallet({ name: options?.name, keypairs });
  }
  get accounts() {
    if (!this.connected) return [];
    return Array.from(this.keypairs.values()).map((kp) => this.toWalletAccount(kp));
  }
  getKeypairRecord(address) {
    return this.keypairs.get(address);
  }
  addKeypair(record) {
    this.keypairs.set(record.address, record);
    return this.toWalletAccount(record);
  }
  toWalletAccount(kp) {
    return {
      address: kp.address,
      publicKey: new Uint8Array(kp.publicKey),
      schemeId: kp.schemeId,
      signatureType: kp.signatureType,
      bump: kp.bump,
      chains: this.chains,
      features: DEFAULT_FEATURES,
      label: kp.label
    };
  }
  requireKeypair(address) {
    const kp = this.keypairs.get(address);
    if (!kp) {
      throw new Error(`Account ${address} is not managed by ${this.name}`);
    }
    return kp;
  }
  signRaw(kp, messageBytes, context) {
    if (kp.schemeId === SIGNATURE_SCHEME_ED25519) {
      const signature2 = ed25519.sign(messageBytes, kp.secretKey);
      const entry2 = {
        scheme: SIGNATURE_SCHEME_ED25519,
        bump: 0,
        publicKey: new Uint8Array(0),
        signature: signature2
      };
      return {
        schemeId: SIGNATURE_SCHEME_ED25519,
        signatureType: "ed25519",
        bump: 0,
        publicKey: new Uint8Array(kp.publicKey),
        signature: signature2,
        wireBytes: serializeTypedSignature(entry2)
      };
    }
    const ctx = context ?? kp.addressBytes;
    const signature = mlDsa44Sign(kp.secretKey, messageBytes, ctx);
    const entry = {
      scheme: SIGNATURE_SCHEME_ML_DSA_44,
      bump: kp.bump,
      publicKey: new Uint8Array(kp.publicKey),
      signature
    };
    return {
      schemeId: SIGNATURE_SCHEME_ML_DSA_44,
      signatureType: "ml-dsa-44",
      bump: kp.bump,
      publicKey: new Uint8Array(kp.publicKey),
      signature,
      wireBytes: serializeTypedSignature(entry)
    };
  }
  async handleSignTypedTransactions(inputs) {
    const outputs = [];
    for (const input of inputs) {
      const kp = this.requireKeypair(input.account.address);
      const raw = input.transaction;
      if (raw.length === 0 || raw[0] !== V2_MESSAGE_PREFIX) {
        throw new Error("solana:signTypedTransaction requires a SIMD-0759 V2 message or transaction (0x82 prefix)");
      }
      const { message, bytesRead } = deserializeMessageV2(raw, 0);
      const msgBytes = serializeMessageV2(message);
      const numReq = message.header.numRequiredSignatures;
      let signatures;
      if (bytesRead === raw.length) {
        if (numReq !== 1) {
          throw new Error(
            `Unsigned V2 message requires ${numReq} signatures; pass a partial TxV2 payload for multi-signer co-signing`
          );
        }
        signatures = [];
      } else {
        const parsed = deserializeTransactionV2(raw);
        signatures = [...parsed.signatures];
      }
      const signerIndex = message.accountKeys.slice(0, numReq).findIndex((k) => bytesEqual(k, kp.addressBytes));
      if (signerIndex === -1) {
        throw new Error(
          `Account ${kp.address} is not among the ${numReq} required signers of this V2 transaction`
        );
      }
      const envelope = this.signRaw(kp, msgBytes);
      const entry = {
        scheme: envelope.schemeId,
        bump: envelope.bump,
        publicKey: envelope.schemeId === SIGNATURE_SCHEME_ED25519 ? new Uint8Array(0) : envelope.publicKey,
        signature: envelope.signature
      };
      if (signatures.length === 0) {
        signatures = [entry];
      } else {
        signatures[signerIndex] = entry;
      }
      const signedTransaction = serializeTransactionV2({ message, signatures });
      const txid = computeTransactionV2Id(msgBytes);
      outputs.push({ signedTransaction, signature: envelope, txid });
    }
    return outputs;
  }
  async handleSignTypedMessages(inputs) {
    return inputs.map((input) => {
      const kp = this.requireKeypair(input.account.address);
      const ctx = input.context ?? kp.addressBytes;
      const envelope = this.signRaw(kp, input.message, ctx);
      return {
        signedMessage: new Uint8Array(input.message),
        signature: envelope.signature,
        signatureType: envelope.signatureType,
        schemeId: envelope.schemeId,
        bump: envelope.bump,
        publicKey: envelope.publicKey,
        context: new Uint8Array(ctx)
      };
    });
  }
  async handleSignIn(inputs) {
    this.connected = true;
    const effectiveInputs = inputs.length > 0 ? inputs : [{}];
    const allKeypairs = Array.from(this.keypairs.values());
    if (allKeypairs.length === 0) {
      throw new Error("Wallet has no accounts");
    }
    return effectiveInputs.map((input) => {
      const kp = input.address ? this.requireKeypair(input.address) : allKeypairs[0];
      const text = formatDefaultSignInText(input, kp.address);
      const signedMessage = new TextEncoder().encode(text);
      const ctx = toAddressBytes(kp.address);
      const envelope = this.signRaw(kp, signedMessage, ctx);
      return {
        account: this.toWalletAccount(kp),
        signedMessage,
        signature: envelope.signature,
        signatureType: envelope.signatureType,
        schemeId: envelope.schemeId,
        bump: envelope.bump,
        publicKey: envelope.publicKey
      };
    });
  }
};

// packages/siws-pq/src/message.ts
var HEADER_SUFFIX = " wants you to sign in with your Solana account:";
function parseSignInMessagePQ(input) {
  const text = typeof input === "string" ? input : new TextDecoder().decode(input);
  const lines = text.split("\n");
  if (lines.length < 2) {
    throw new Error("Invalid SIWS message: missing header or address line");
  }
  const headerLine = lines[0];
  if (!headerLine.endsWith(HEADER_SUFFIX)) {
    throw new Error("Invalid SIWS message header");
  }
  const domain = headerLine.slice(0, headerLine.length - HEADER_SUFFIX.length);
  const address = lines[1].trim();
  if (!domain || !address) {
    throw new Error("Invalid SIWS message: empty domain or address");
  }
  let statement;
  let uri;
  let version;
  let chainId;
  let nonce;
  let issuedAt;
  let expirationTime;
  let notBefore;
  let requestId;
  const resources = [];
  const fieldPrefixes = [
    "URI: ",
    "Version: ",
    "Chain ID: ",
    "Nonce: ",
    "Issued At: ",
    "Expiration Time: ",
    "Not Before: ",
    "Request ID: ",
    "Resources:"
  ];
  let idx = 2;
  if (idx < lines.length && lines[idx] === "") idx++;
  if (idx < lines.length && !fieldPrefixes.some((p) => lines[idx].startsWith(p))) {
    const stmtLines = [];
    while (idx < lines.length && lines[idx] !== "") {
      stmtLines.push(lines[idx]);
      idx++;
    }
    statement = stmtLines.join("\n");
    if (idx < lines.length && lines[idx] === "") idx++;
  }
  let inResources = false;
  for (; idx < lines.length; idx++) {
    const line = lines[idx];
    if (inResources) {
      if (line.startsWith("- ")) {
        resources.push(line.slice(2));
        continue;
      }
      inResources = false;
    }
    if (line.startsWith("URI: ")) uri = line.slice(5);
    else if (line.startsWith("Version: ")) version = line.slice(9);
    else if (line.startsWith("Chain ID: ")) chainId = line.slice(10);
    else if (line.startsWith("Nonce: ")) nonce = line.slice(7);
    else if (line.startsWith("Issued At: ")) issuedAt = line.slice(11);
    else if (line.startsWith("Expiration Time: ")) expirationTime = line.slice(17);
    else if (line.startsWith("Not Before: ")) notBefore = line.slice(12);
    else if (line.startsWith("Request ID: ")) requestId = line.slice(12);
    else if (line === "Resources:") inResources = true;
  }
  return {
    domain,
    address,
    statement,
    uri,
    version,
    chainId,
    nonce,
    issuedAt,
    expirationTime,
    notBefore,
    requestId,
    resources: resources.length > 0 ? resources : void 0
  };
}

// packages/siws-pq/src/verify.ts
function verifySignInPQ(input, output, options) {
  const checks = {
    schemeConsistent: false,
    addressMatchesPda: false,
    offCurveInvariant: false,
    messageMatchesInput: false,
    timeWindowValid: false,
    signatureValid: false
  };
  const fail = (reason, parsed2) => ({
    valid: false,
    schemeId: output.schemeId,
    signatureType: output.signatureType,
    address: output.account?.address,
    parsed: parsed2,
    reason,
    checks
  });
  const isEd25519 = output.signatureType === "ed25519" && output.schemeId === SIGNATURE_SCHEME_ED25519;
  const isMlDsa44 = output.signatureType === "ml-dsa-44" && output.schemeId === SIGNATURE_SCHEME_ML_DSA_44;
  if (!isEd25519 && !isMlDsa44) {
    return fail(
      `Inconsistent or unsupported signatureType/schemeId: ${String(output.signatureType)} / ${String(output.schemeId)}`
    );
  }
  checks.schemeConsistent = true;
  let parsed;
  try {
    parsed = parseSignInMessagePQ(output.signedMessage);
  } catch (err) {
    return fail(`Failed to parse signed SIWS message: ${err.message}`);
  }
  if (parsed.address !== output.account.address) {
    return fail(
      `Signed message address (${parsed.address}) does not match account address (${output.account.address})`,
      parsed
    );
  }
  if (input.address && parsed.address !== input.address) {
    return fail(`Address mismatch: expected ${input.address}, got ${parsed.address}`, parsed);
  }
  if (input.domain && parsed.domain !== input.domain) {
    return fail(`Domain mismatch: expected ${input.domain}, got ${parsed.domain}`, parsed);
  }
  if (input.nonce && parsed.nonce !== input.nonce) {
    return fail(`Nonce mismatch: expected ${input.nonce}, got ${parsed.nonce ?? "(none)"}`, parsed);
  }
  if (input.statement && parsed.statement !== input.statement) {
    return fail("Statement mismatch between SIWS input and signed message", parsed);
  }
  if (input.uri && parsed.uri !== input.uri) {
    return fail(`URI mismatch: expected ${input.uri}, got ${parsed.uri ?? "(none)"}`, parsed);
  }
  if (input.chainId && parsed.chainId !== input.chainId) {
    return fail(`Chain ID mismatch: expected ${input.chainId}, got ${parsed.chainId ?? "(none)"}`, parsed);
  }
  checks.messageMatchesInput = true;
  const now = options?.nowMs ?? Date.now();
  if (parsed.expirationTime) {
    const exp = Date.parse(parsed.expirationTime);
    if (Number.isNaN(exp) || now > exp) {
      return fail(`SIWS message expired at ${parsed.expirationTime}`, parsed);
    }
  }
  if (parsed.notBefore) {
    const nbf = Date.parse(parsed.notBefore);
    if (Number.isNaN(nbf) || now < nbf) {
      return fail(`SIWS message not valid before ${parsed.notBefore}`, parsed);
    }
  }
  checks.timeWindowValid = true;
  let addressBytes;
  try {
    addressBytes = toAddressBytes(output.account.address);
  } catch (err) {
    return fail(err.message, parsed);
  }
  if (isEd25519) {
    if (output.publicKey.length !== ED25519_PUBLIC_KEY_BYTES) {
      return fail(`Invalid Ed25519 publicKey length: ${output.publicKey.length}`, parsed);
    }
    if (output.signature.length !== ED25519_SIGNATURE_BYTES) {
      return fail(`Invalid Ed25519 signature length: ${output.signature.length}`, parsed);
    }
    const addrCheck2 = verifyTypedSignerAddress(
      addressBytes,
      SIGNATURE_SCHEME_ED25519,
      output.publicKey,
      0
    );
    if (!addrCheck2.valid) {
      return fail(addrCheck2.reason ?? "Ed25519 address mismatch", parsed);
    }
    checks.addressMatchesPda = true;
    checks.offCurveInvariant = true;
    let sigOk2 = false;
    try {
      sigOk2 = ed25519.verify(output.signature, output.signedMessage, output.publicKey, {
        zip215: false
      });
    } catch {
      sigOk2 = false;
    }
    if (!sigOk2) {
      return fail("Ed25519 signature verification failed", parsed);
    }
    checks.signatureValid = true;
    return {
      valid: true,
      schemeId: SIGNATURE_SCHEME_ED25519,
      signatureType: "ed25519",
      address: output.account.address,
      parsed,
      checks
    };
  }
  if (output.publicKey.length !== ML_DSA_44_PUBLIC_KEY_BYTES) {
    return fail(
      `Invalid ML-DSA-44 publicKey length: ${output.publicKey.length} (expected ${ML_DSA_44_PUBLIC_KEY_BYTES})`,
      parsed
    );
  }
  if (output.signature.length !== ML_DSA_44_SIGNATURE_BYTES) {
    return fail(
      `Invalid ML-DSA-44 signature length: ${output.signature.length} (expected ${ML_DSA_44_SIGNATURE_BYTES})`,
      parsed
    );
  }
  if (isOnEd25519Curve(addressBytes)) {
    return fail("ML-DSA-44 account address must be off-curve (SIMD-0759 PDA invariant)", parsed);
  }
  checks.offCurveInvariant = true;
  const addrCheck = verifyTypedSignerAddress(
    addressBytes,
    SIGNATURE_SCHEME_ML_DSA_44,
    output.publicKey,
    output.bump
  );
  if (!addrCheck.valid) {
    return fail(addrCheck.reason ?? "ML-DSA-44 PDA derivation mismatch", parsed);
  }
  checks.addressMatchesPda = true;
  const context = options?.contextOverride ?? addressBytes;
  let sigOk = false;
  try {
    sigOk = mlDsa44Verify(output.publicKey, output.signedMessage, output.signature, context);
  } catch {
    sigOk = false;
  }
  if (!sigOk) {
    return fail("FIPS 204 ML-DSA-44 signature verification failed", parsed);
  }
  checks.signatureValid = true;
  return {
    valid: true,
    schemeId: SIGNATURE_SCHEME_ML_DSA_44,
    signatureType: "ml-dsa-44",
    address: output.account.address,
    parsed,
    checks
  };
}

// packages/anchor-pq/src/ata.ts
var TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
var TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
var ASSOCIATED_TOKEN_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
var TokenOwnerOffCurveError = class extends Error {
  constructor(ownerAddress) {
    super(
      `TokenOwnerOffCurveError: owner ${ownerAddress} is off the Ed25519 curve (set allowOwnerOffCurve = true for ML-DSA-44 PQ signers)`
    );
    this.name = "TokenOwnerOffCurveError";
  }
};
function getAssociatedTokenAddressPQ(mint, owner, options) {
  const allowOwnerOffCurve = options?.allowOwnerOffCurve ?? true;
  const mintBytes = toAddressBytes(mint);
  const ownerBytes = toAddressBytes(owner);
  const ownerAddress = encodeBase58(ownerBytes);
  const tokenProgramBytes = options?.tokenProgramId ? toAddressBytes(options.tokenProgramId) : decodeBase58(TOKEN_PROGRAM_ID);
  const ataProgramBytes = options?.associatedTokenProgramId ? toAddressBytes(options.associatedTokenProgramId) : decodeBase58(ASSOCIATED_TOKEN_PROGRAM_ID);
  const ownerIsOffCurve = !isOnEd25519Curve(ownerBytes);
  if (!allowOwnerOffCurve && ownerIsOffCurve) {
    throw new TokenOwnerOffCurveError(ownerAddress);
  }
  if (options?.pqSigner) {
    const check = verifyTypedSignerAddress(
      ownerBytes,
      options.pqSigner.schemeId,
      options.pqSigner.publicKey,
      options.pqSigner.bump
    );
    if (!check.valid) {
      throw new Error(`Invalid ML-DSA-44 owner PDA: ${check.reason}`);
    }
  }
  const [addressBytes, bump] = findProgramAddress(
    [ownerBytes, tokenProgramBytes, mintBytes],
    ataProgramBytes
  );
  return {
    address: encodeBase58(addressBytes),
    addressBytes,
    bump,
    ownerIsOffCurve,
    tokenProgramId: encodeBase58(tokenProgramBytes)
  };
}

// packages/anchor-pq/src/utils/v2.ts
function buildV2Transaction(params) {
  const feePayerBytes = toAddressBytes(params.feePayer);
  const feePayerStr = encodeBase58(feePayerBytes);
  const lifetimeBytes = toAddressBytes(params.lifetimeSpecifier);
  const map = /* @__PURE__ */ new Map();
  map.set(feePayerStr, {
    address: feePayerStr,
    bytes: feePayerBytes,
    isSigner: true,
    isWritable: true
  });
  const upsert = (pubkey, isSigner, isWritable) => {
    const bytes = toAddressBytes(pubkey);
    const addr = encodeBase58(bytes);
    const existing = map.get(addr);
    if (existing) {
      existing.isSigner = existing.isSigner || isSigner;
      existing.isWritable = existing.isWritable || isWritable;
    } else {
      map.set(addr, { address: addr, bytes, isSigner, isWritable });
    }
  };
  for (const ix of params.instructions) {
    for (const meta of ix.keys) {
      upsert(meta.pubkey, meta.isSigner, meta.isWritable);
    }
    upsert(ix.programId, false, false);
  }
  const feePayerMeta = map.get(feePayerStr);
  const others = Array.from(map.values()).filter((m) => m.address !== feePayerStr);
  const writableSigners = [feePayerMeta, ...others.filter((m) => m.isSigner && m.isWritable)];
  const readonlySigners = others.filter((m) => m.isSigner && !m.isWritable);
  const writableNonSigners = others.filter((m) => !m.isSigner && m.isWritable);
  const readonlyNonSigners = others.filter((m) => !m.isSigner && !m.isWritable);
  const ordered = [
    ...writableSigners,
    ...readonlySigners,
    ...writableNonSigners,
    ...readonlyNonSigners
  ];
  const indexByAddr = /* @__PURE__ */ new Map();
  ordered.forEach((m, idx) => indexByAddr.set(m.address, idx));
  const compiledInstructions = params.instructions.map((ix) => {
    const programAddr = encodeBase58(toAddressBytes(ix.programId));
    const programIdIndex = indexByAddr.get(programAddr);
    if (programIdIndex === void 0) {
      throw new Error(`Program ID ${programAddr} missing from compiled account keys`);
    }
    const accountKeyIndexes = new Uint8Array(
      ix.keys.map((k) => {
        const addr = encodeBase58(toAddressBytes(k.pubkey));
        const idx = indexByAddr.get(addr);
        if (idx === void 0) throw new Error(`Account ${addr} missing from compiled account keys`);
        return idx;
      })
    );
    return {
      programIdIndex,
      accountKeyIndexes,
      data: ix.data
    };
  });
  const message = {
    header: {
      numRequiredSignatures: writableSigners.length + readonlySigners.length,
      numReadonlySignedAccounts: readonlySigners.length,
      numReadonlyUnsignedAccounts: readonlyNonSigners.length
    },
    config: params.config ?? {},
    lifetimeSpecifier: lifetimeBytes,
    accountKeys: ordered.map((m) => m.bytes),
    instructions: compiledInstructions
  };
  const serializedMessage = serializeMessageV2(message);
  const txid = computeTransactionV2Id(serializedMessage);
  return {
    version: 2,
    message,
    serializedMessage,
    txid,
    txidHex: bytesToHex2(txid)
  };
}
var MlDsa44Signer = class _MlDsa44Signer {
  schemeId = SIGNATURE_SCHEME_ML_DSA_44;
  address;
  addressBytes;
  publicKey;
  bump;
  secretKey;
  constructor(record) {
    if (record.schemeId !== SIGNATURE_SCHEME_ML_DSA_44) {
      throw new Error("MlDsa44Signer requires an ML-DSA-44 keypair record");
    }
    this.address = record.address;
    this.addressBytes = record.addressBytes;
    this.publicKey = record.publicKey;
    this.bump = record.bump;
    this.secretKey = record.secretKey;
  }
  static generate(seed) {
    return new _MlDsa44Signer(generateMlDsa44Keypair(seed));
  }
  async signV2Message(serializedMessageV2) {
    const signature = mlDsa44Sign(this.secretKey, serializedMessageV2, this.addressBytes);
    return {
      scheme: SIGNATURE_SCHEME_ML_DSA_44,
      bump: this.bump,
      publicKey: new Uint8Array(this.publicKey),
      signature
    };
  }
};
var Ed25519Signer = class _Ed25519Signer {
  schemeId = SIGNATURE_SCHEME_ED25519;
  address;
  addressBytes;
  publicKey;
  bump = 0;
  secretKey;
  constructor(record) {
    if (record.schemeId !== SIGNATURE_SCHEME_ED25519) {
      throw new Error("Ed25519Signer requires an Ed25519 keypair record");
    }
    this.address = record.address;
    this.addressBytes = record.addressBytes;
    this.publicKey = record.publicKey;
    this.secretKey = record.secretKey;
  }
  static generate(seed) {
    return new _Ed25519Signer(generateEd25519Keypair(seed));
  }
  async signV2Message(serializedMessageV2) {
    const signature = ed25519.sign(serializedMessageV2, this.secretKey);
    return {
      scheme: SIGNATURE_SCHEME_ED25519,
      bump: 0,
      publicKey: new Uint8Array(0),
      signature
    };
  }
};
async function signV2Transaction(message, signers, options) {
  const numReq = message.header.numRequiredSignatures;
  const requiredKeys = message.accountKeys.slice(0, numReq);
  if (signers.length < numReq) {
    throw new Error(`Not enough signers: required ${numReq}, provided ${signers.length}`);
  }
  if (signers.length > numReq) {
    throw new Error(`Too many signers: required ${numReq}, provided ${signers.length}`);
  }
  const serializedMessage = serializeMessageV2(message);
  const orderedSignatures = [];
  for (let i = 0; i < requiredKeys.length; i++) {
    const reqKey = requiredKeys[i];
    const signer = signers.find((s) => bytesEqual(s.addressBytes, reqKey));
    if (!signer) {
      throw new Error(`Missing required signer for account ${encodeBase58(reqKey)}`);
    }
    const entry = await signer.signV2Message(serializedMessage);
    orderedSignatures.push(entry);
  }
  const transaction = {
    message,
    signatures: orderedSignatures
  };
  const wireBytes = serializeTransactionV2(transaction, options);
  const txid = computeTransactionV2Id(serializedMessage);
  return {
    version: 2,
    transaction,
    wireBytes,
    txid,
    txidHex: bytesToHex2(txid)
  };
}

// demo/src/main.ts
var USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
var wallet = null;
var pqAccount = null;
var edAccount = null;
var lastSiwsOutput = null;
var lastSiwsInput = {
  domain: "pq.vardek.xyz",
  statement: "Authenticate Post-Quantum ML-DSA-44 Solana Wallet",
  uri: "https://pq.vardek.xyz",
  version: "1",
  chainId: "edgenet",
  nonce: "pq-demo-" + Math.random().toString(16).slice(2, 10),
  issuedAt: (/* @__PURE__ */ new Date()).toISOString()
};
function el(id2) {
  const node = document.getElementById(id2);
  if (!node) throw new Error(`Missing element #${id2}`);
  return node;
}
function setStatus(id2, ok, message) {
  const node = el(id2);
  node.className = `status ${ok ? "ok" : "err"}`;
  node.textContent = message;
}
async function handleGenerateWallet() {
  const t0 = performance.now();
  wallet = ReferencePqWallet.create({ name: "Vardek Browser PQ Wallet" });
  const { accounts } = await wallet.features[StandardConnect].connect();
  const elapsed = performance.now() - t0;
  pqAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ML_DSA_44) ?? null;
  edAccount = accounts.find((a) => a.schemeId === SIGNATURE_SCHEME_ED25519) ?? null;
  if (!pqAccount || !edAccount) return;
  const offCurve = !isOnEd25519Curve(
    wallet.getKeypairRecord(pqAccount.address).addressBytes
  );
  el("pq-address").textContent = pqAccount.address;
  el("pq-bump").textContent = String(pqAccount.bump);
  el("pq-pk-len").textContent = `${pqAccount.publicKey.length} bytes (FIPS 204 ML-DSA-44)`;
  el("pq-offcurve").textContent = offCurve ? "YES (System Program PDA, no Ed25519 privkey exists)" : "NO";
  el("pq-keygen-ms").textContent = `${elapsed.toFixed(2)} ms`;
  const splAta = getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, {
    pqSigner: {
      schemeId: SIGNATURE_SCHEME_ML_DSA_44,
      publicKey: pqAccount.publicKey,
      bump: pqAccount.bump
    }
  });
  const t22Ata = getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, {
    tokenProgramId: TOKEN_2022_PROGRAM_ID
  });
  el("ata-spl").textContent = `${splAta.address} (bump ${splAta.bump})`;
  el("ata-t22").textContent = `${t22Ata.address} (bump ${t22Ata.bump})`;
  setStatus("ata-status", true, "Off-curve ATA derivation succeeded (allowOwnerOffCurve = true)");
  el("btn-siws").disabled = false;
  el("btn-txv2").disabled = false;
  el("btn-ata-legacy").disabled = false;
}
function handleTestLegacyAtaCrash() {
  if (!pqAccount) return;
  try {
    getAssociatedTokenAddressPQ(USDC_MINT, pqAccount.address, { allowOwnerOffCurve: false });
    setStatus("ata-status", true, "Unexpectedly succeeded");
  } catch (err) {
    setStatus("ata-status", false, err.message);
  }
}
async function handleSignSiws() {
  if (!wallet || !pqAccount) return;
  lastSiwsInput = {
    ...lastSiwsInput,
    nonce: "pq-demo-" + Math.random().toString(16).slice(2, 10),
    issuedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const t0 = performance.now();
  const [output] = await wallet.features[SolanaSignIn].signIn({
    ...lastSiwsInput,
    address: pqAccount.address
  });
  const signMs = performance.now() - t0;
  lastSiwsOutput = output;
  const t1 = performance.now();
  const verify = verifySignInPQ({ ...lastSiwsInput, address: pqAccount.address }, lastSiwsOutput);
  const verifyMs = performance.now() - t1;
  el("siws-message").textContent = new TextDecoder().decode(lastSiwsOutput.signedMessage);
  el("siws-meta").textContent = `scheme=0x01 (ml-dsa-44) | sig=${lastSiwsOutput.signature.length} B | pk=${lastSiwsOutput.publicKey.length} B | bump=${lastSiwsOutput.bump} | sign=${signMs.toFixed(2)} ms | verify=${verifyMs.toFixed(2)} ms`;
  setStatus(
    "siws-status",
    verify.valid,
    verify.valid ? "VERIFIED: PDA + off-curve invariant + FIPS 204 context (address) passed" : `REJECTED: ${verify.reason}`
  );
  el("btn-siws-tamper").disabled = false;
}
function handleTamperSiws() {
  if (!lastSiwsOutput || !pqAccount) return;
  const tamperedText = new TextDecoder().decode(lastSiwsOutput.signedMessage).replace("Authenticate", "Drain");
  const tamperedOut = {
    ...lastSiwsOutput,
    signedMessage: new TextEncoder().encode(tamperedText)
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
async function handleBuildAndSignTxV2() {
  if (!wallet || !pqAccount || !edAccount) return;
  const includeEd = el("chk-ed-cosigner").checked;
  const pqRecord = wallet.getKeypairRecord(pqAccount.address);
  const edRecord = wallet.getKeypairRecord(edAccount.address);
  const pqSigner = new MlDsa44Signer(pqRecord);
  const edSigner = new Ed25519Signer(edRecord);
  const recipient = new Uint8Array(32).fill(85);
  const blockhash = new Uint8Array(32);
  crypto.getRandomValues(blockhash);
  const keys = [
    { pubkey: pqSigner.address, isSigner: true, isWritable: true },
    { pubkey: recipient, isSigner: false, isWritable: true }
  ];
  if (includeEd) {
    keys.push({ pubkey: edSigner.address, isSigner: true, isWritable: false });
  }
  const built = buildV2Transaction({
    feePayer: pqSigner.address,
    lifetimeSpecifier: blockhash,
    config: { priorityFee: 5000n, computeUnitLimit: 2e5 },
    instructions: [
      {
        programId: SYSTEM_PROGRAM_ID_BYTES,
        keys,
        data: new Uint8Array([2, 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0])
      }
    ]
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
  const bar = el("tx-bar");
  const msgPct = breakdown.messageBytes / MAX_TX_V2_SIZE * 100;
  const pqBytes = breakdown.signatureSlots.filter((s) => s.scheme === SIGNATURE_SCHEME_ML_DSA_44).reduce((a, b) => a + b.bytes, 0);
  const edBytes = breakdown.signatureSlots.filter((s) => s.scheme === SIGNATURE_SCHEME_ED25519).reduce((a, b) => a + b.bytes, 0);
  const pqPct = pqBytes / MAX_TX_V2_SIZE * 100;
  const edPct = edBytes / MAX_TX_V2_SIZE * 100;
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
    ${breakdown.signatureSlots.map(
    (s) => `<tr><td>Typed Signature #${s.index} (${s.schemeName})</td><td>${s.bytes} B</td><td>offset ${s.offset}, bump=${s.bump}, pk=${s.inlinePublicKeyBytes} B, sig=${s.signatureBytes} B</td></tr>`
  ).join("")}
    <tr><td><strong>Total TxV2 Wire Payload</strong></td><td><strong>${breakdown.totalBytes} B</strong></td><td><strong>${breakdown.remainingUnder8KB} B under SIMD-0742 8192 B cap</strong></td></tr>
  `;
  el("tx-txid").textContent = breakdown.txidHex;
  el("tx-wire-hex").textContent = bytesToHex2(signed.wireBytes.subarray(0, 96)) + ` ... (${signed.wireBytes.length} bytes total)`;
  setStatus(
    "tx-status",
    verified.valid,
    verified.valid ? `VERIFIED TxV2: ${breakdown.signatureSlots.length} typed signature(s) valid | sign=${signMs.toFixed(2)} ms | verify=${verifyMs.toFixed(2)} ms` : "VERIFICATION FAILED"
  );
}
function init() {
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
/*! Bundled license information:

@noble/hashes/esm/utils.js:
@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@noble/post-quantum/esm/utils.js:
@noble/post-quantum/esm/_crystals.js:
@noble/post-quantum/esm/ml-dsa.js:
  (*! noble-post-quantum - MIT License (c) 2024 Paul Miller (paulmillr.com) *)

@noble/curves/esm/utils.js:
@noble/curves/esm/abstract/modular.js:
@noble/curves/esm/abstract/curve.js:
@noble/curves/esm/abstract/edwards.js:
@noble/curves/esm/ed25519.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
//# sourceMappingURL=app.js.map
