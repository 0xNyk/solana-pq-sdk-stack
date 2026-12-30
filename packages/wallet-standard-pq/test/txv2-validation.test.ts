import { describe, expect, it } from "vitest";
import { ed25519 } from "@noble/curves/ed25519";
import {
  MAX_TX_V2_ACCOUNTS,
  MAX_TX_V2_INSTRUCTIONS,
  MAX_TX_V2_SIGNATURES,
  MAX_TX_V2_SIZE,
  SIGNATURE_SCHEME_ED25519,
  SIGNATURE_SCHEME_FN_DSA_512,
  SIGNATURE_SCHEME_ML_DSA_44,
  SYSTEM_PROGRAM_ID_BYTES,
  V2_MESSAGE_PREFIX,
  deserializeMessageV2,
  deserializeTransactionV2,
  deserializeTypedSignature,
  generateEd25519Keypair,
  generateMlDsa44Keypair,
  inspectTransactionV2Bytes,
  mlDsa44Sign,
  serializeMessageV2,
  serializeTransactionV2,
  serializeTypedSignature,
  validateMessageV2,
  verifyTransactionV2Signatures,
  type CompiledInstructionV2,
  type MessageV2,
  type ReferenceKeypairRecord,
  type TransactionV2,
  type TypedSignatureEntry,
} from "@solana/wallet-standard-pq";

const pqPayer = generateMlDsa44Keypair(new Uint8Array(32).fill(1));
const pqOther = generateMlDsa44Keypair(new Uint8Array(32).fill(2));
const edCosigners = Array.from({ length: 12 }, (_, i) =>
  generateEd25519Keypair(new Uint8Array(32).fill(10 + i))
);
const BLOCKHASH = new Uint8Array(32).fill(0xab);

function makeKey(id: number): Uint8Array {
  const out = new Uint8Array(32);
  out[0] = (id >> 8) & 0xff;
  out[1] = id & 0xff;
  out[31] = 0x7f;
  return out;
}

function u32le(value: number): Uint8Array {
  const buf = new Uint8Array(4);
  new DataView(buf.buffer).setUint32(0, value >>> 0, true);
  return buf;
}

function concat(...chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

function signSlot(kp: ReferenceKeypairRecord, messageBytes: Uint8Array, ctx?: Uint8Array): Uint8Array {
  if (kp.schemeId === SIGNATURE_SCHEME_ED25519) {
    const signature = ed25519.sign(messageBytes, kp.secretKey);
    return serializeTypedSignature({
      scheme: SIGNATURE_SCHEME_ED25519,
      bump: 0,
      publicKey: new Uint8Array(0),
      signature,
    });
  }
  const signature = mlDsa44Sign(kp.secretKey, messageBytes, ctx ?? kp.addressBytes);
  return serializeTypedSignature({
    scheme: SIGNATURE_SCHEME_ML_DSA_44,
    bump: kp.bump,
    publicKey: kp.publicKey,
    signature,
  });
}

interface RawInstructionSpec {
  programIdIndex?: number;
  accounts?: number[];
  dataLen?: number;
}

interface RawV2Options {
  prefix?: number;
  signers?: number;
  readonlySigned?: number;
  readonlyUnsigned?: number;
  accounts?: number;
  duplicateAccount?: boolean;
  mask?: number;
  configWords?: number[];
  instructions?: RawInstructionSpec[];
  overrideSlots?: (message: Uint8Array, defaultSlots: Uint8Array[]) => Uint8Array[];
}

/**
 * Raw TxV2 wire builder mirroring the SolPQ invalid.json corpus generator so
 * tests can emit both exact boundary controls and intentionally malformed bytes.
 */
function buildRawTxV2(options: RawV2Options = {}): {
  messageBytes: Uint8Array;
  wireBytes: Uint8Array;
} {
  const prefix = options.prefix ?? V2_MESSAGE_PREFIX;
  const signers = options.signers ?? 1;
  const readonlySigned = options.readonlySigned ?? 0;
  const readonlyUnsigned = options.readonlyUnsigned ?? 1;
  const accounts = options.accounts ?? 3;
  const mask = options.mask ?? 0b01100;
  const configWords = options.configWords ?? [200_000, 1 << 20];
  const instructions = options.instructions ?? [{}];

  const signerKps: ReferenceKeypairRecord[] = Array.from({ length: signers }, (_, i) =>
    i === 0 ? pqPayer : edCosigners[i - 1]!
  );

  const nonSignerCount = Math.max(0, accounts - signers - 1);
  const addresses: Uint8Array[] = [
    ...signerKps.map((k) => k.addressBytes),
    ...Array.from({ length: nonSignerCount }, (_, i) => makeKey(100 + i)),
  ];
  if (addresses.length < accounts) {
    addresses.push(SYSTEM_PROGRAM_ID_BYTES);
  }
  const finalAddresses = addresses.slice(0, accounts);
  if (options.duplicateAccount && finalAddresses.length >= 2) {
    finalAddresses[1] = new Uint8Array(finalAddresses[0]!);
  }

  const ixHeaders: Uint8Array[] = [];
  const ixBodies: Uint8Array[] = [];
  for (const spec of instructions) {
    const programIdIndex = spec.programIdIndex ?? Math.max(0, finalAddresses.length - 1);
    const accs = spec.accounts ?? [0, 0];
    const dataLen = spec.dataLen ?? 12;
    const hdr = new Uint8Array(4);
    hdr[0] = programIdIndex & 0xff;
    hdr[1] = accs.length & 0xff;
    new DataView(hdr.buffer).setUint16(2, dataLen, true);
    ixHeaders.push(hdr);

    const data = new Uint8Array(dataLen);
    if (dataLen >= 4) {
      new DataView(data.buffer).setUint32(0, 2, true);
    }
    ixBodies.push(new Uint8Array(accs), data);
  }

  const messageBytes = concat(
    new Uint8Array([prefix, signers, readonlySigned, readonlyUnsigned]),
    u32le(mask),
    BLOCKHASH,
    new Uint8Array([instructions.length, finalAddresses.length]),
    ...finalAddresses,
    ...configWords.map(u32le),
    ...ixHeaders,
    ...ixBodies
  );

  const defaultSlots = signerKps.map((kp) => signSlot(kp, messageBytes));
  const slots = options.overrideSlots ? options.overrideSlots(messageBytes, defaultSlots) : defaultSlots;

  return {
    messageBytes,
    wireBytes: concat(messageBytes, ...slots),
  };
}

function makeValidMessage(overrides: Partial<MessageV2> = {}): MessageV2 {
  const defaultIx: CompiledInstructionV2 = {
    programIdIndex: 2,
    accountKeyIndexes: new Uint8Array([0, 1]),
    data: new Uint8Array([2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  };
  return {
    header: {
      numRequiredSignatures: 1,
      numReadonlySignedAccounts: 0,
      numReadonlyUnsignedAccounts: 1,
    },
    config: {
      computeUnitLimit: 200_000,
    },
    lifetimeSpecifier: BLOCKHASH,
    accountKeys: [pqPayer.addressBytes, makeKey(1), SYSTEM_PROGRAM_ID_BYTES],
    instructions: [defaultIx],
    ...overrides,
  };
}

function signEntry(kp: ReferenceKeypairRecord, msgBytes: Uint8Array): TypedSignatureEntry {
  if (kp.schemeId === SIGNATURE_SCHEME_ED25519) {
    return {
      scheme: SIGNATURE_SCHEME_ED25519,
      bump: 0,
      publicKey: new Uint8Array(0),
      signature: ed25519.sign(msgBytes, kp.secretKey),
    };
  }
  return {
    scheme: SIGNATURE_SCHEME_ML_DSA_44,
    bump: kp.bump,
    publicKey: kp.publicKey,
    signature: mlDsa44Sign(kp.secretKey, msgBytes, kp.addressBytes),
  };
}

describe("TxV2 zero-signer verification and reader validation", () => {
  describe("zero-signer verification rejection", () => {
    it("rejects zero-signer TransactionV2 constructed directly in memory", () => {
      const zeroSignerTx: TransactionV2 = {
        message: makeValidMessage({
          header: {
            numRequiredSignatures: 0,
            numReadonlySignedAccounts: 0,
            numReadonlyUnsignedAccounts: 1,
          },
        }),
        signatures: [],
      };

      const verified = verifyTransactionV2Signatures(zeroSignerTx);
      expect(verified.valid).toBe(false);
      expect(verified.results).toEqual([]);
      expect(verified.reason).toMatch(/at least 1 signature/i);
    });

    it("rejects zero signatures even when numRequiredSignatures >= 1", () => {
      const tx: TransactionV2 = {
        message: makeValidMessage(),
        signatures: [],
      };

      const verified = verifyTransactionV2Signatures(tx);
      expect(verified.valid).toBe(false);
      expect(verified.results).toEqual([]);
      expect(verified.reason).toMatch(/at least 1 signature/i);
    });

    it("rejects numRequiredSignatures === 0 even when a signature entry is attached", () => {
      const validMsg = makeValidMessage();
      const validBytes = serializeMessageV2(validMsg);
      const tx: TransactionV2 = {
        message: {
          ...validMsg,
          header: {
            numRequiredSignatures: 0,
            numReadonlySignedAccounts: 0,
            numReadonlyUnsignedAccounts: 1,
          },
        },
        signatures: [signEntry(pqPayer, validBytes)],
      };

      const verified = verifyTransactionV2Signatures(tx);
      expect(verified.valid).toBe(false);
      expect(verified.reason).toMatch(/at least 1 signature/i);
    });

    it("rejects signature count mismatch on direct TransactionV2 objects", () => {
      const twoSignerMsg = makeValidMessage({
        header: {
          numRequiredSignatures: 2,
          numReadonlySignedAccounts: 0,
          numReadonlyUnsignedAccounts: 1,
        },
        accountKeys: [pqPayer.addressBytes, edCosigners[0]!.addressBytes, SYSTEM_PROGRAM_ID_BYTES],
      });
      const msgBytes = serializeMessageV2(twoSignerMsg);
      const tx: TransactionV2 = {
        message: twoSignerMsg,
        signatures: [signEntry(pqPayer, msgBytes)],
      };

      const verified = verifyTransactionV2Signatures(tx);
      expect(verified.valid).toBe(false);
      expect(verified.reason).toMatch(/does not match numRequiredSignatures/);
      expect(verified.results).toHaveLength(1);
      expect(verified.results[0]!.valid).toBe(true);
    });

    it("rejects structurally invalid direct TransactionV2 objects without throwing", () => {
      const badMsg = makeValidMessage({
        header: {
          numRequiredSignatures: 1,
          numReadonlySignedAccounts: 1, // read-only fee payer
          numReadonlyUnsignedAccounts: 1,
        },
      });
      const dummySig: TypedSignatureEntry = {
        scheme: SIGNATURE_SCHEME_ED25519,
        bump: 0,
        publicKey: new Uint8Array(0),
        signature: new Uint8Array(64),
      };
      const verified = verifyTransactionV2Signatures({ message: badMsg, signatures: [dummySig] });
      expect(verified.valid).toBe(false);
      expect(verified.reason).toMatch(/fee payer must be writable/);
      expect(verified.results).toEqual([]);
    });

    it("rejects zero-signer TxV2 wire bytes at message, transaction, and inspector readers", () => {
      const { messageBytes, wireBytes } = buildRawTxV2({ signers: 0 });
      expect(() => deserializeMessageV2(messageBytes)).toThrow(/at least 1 signature/);
      expect(() => deserializeTransactionV2(wireBytes)).toThrow(/at least 1 signature/);
      expect(() => inspectTransactionV2Bytes(wireBytes)).toThrow(/at least 1 signature/);
    });
  });

  describe("valid TxV2 boundary controls (SolPQ invalid.json valid controls)", () => {
    it("parses, round-trips, inspects, and verifies all 6 valid boundary controls", () => {
      const baseline = buildRawTxV2();
      const padding = MAX_TX_V2_SIZE - baseline.wireBytes.length;

      const validCases: Array<{ name: string; wireBytes: Uint8Array; expectedBytes?: number }> = [
        {
          name: "Exactly 8,192 bytes",
          wireBytes: buildRawTxV2({ instructions: [{ dataLen: 12 + padding }] }).wireBytes,
          expectedBytes: MAX_TX_V2_SIZE,
        },
        {
          name: "One signer, one instruction",
          wireBytes: baseline.wireBytes,
        },
        {
          name: "64 accounts",
          wireBytes: buildRawTxV2({ accounts: MAX_TX_V2_ACCOUNTS }).wireBytes,
        },
        {
          name: "64 instructions",
          wireBytes: buildRawTxV2({
            instructions: Array.from({ length: MAX_TX_V2_INSTRUCTIONS }, () => ({})),
          }).wireBytes,
        },
        {
          name: "12 signatures",
          wireBytes: buildRawTxV2({ signers: MAX_TX_V2_SIGNATURES, accounts: 14 }).wireBytes,
        },
        {
          name: "Priority fee and heap size set",
          wireBytes: buildRawTxV2({
            mask: 0b11111,
            configWords: [1, 0, 200_000, 1 << 20, 64 * 1024],
          }).wireBytes,
        },
      ];

      for (const tc of validCases) {
        if (tc.expectedBytes !== undefined) {
          expect(tc.wireBytes.length, tc.name).toBe(tc.expectedBytes);
        }
        const parsed = deserializeTransactionV2(tc.wireBytes);
        const reserialized = serializeTransactionV2(parsed);
        expect(reserialized, `${tc.name} round-trip`).toEqual(tc.wireBytes);

        const inspected = inspectTransactionV2Bytes(tc.wireBytes);
        expect(inspected.totalBytes, `${tc.name} inspect`).toBe(tc.wireBytes.length);

        const verified = verifyTransactionV2Signatures(parsed);
        expect(verified.valid, `${tc.name} verify`).toBe(true);
        expect(verified.results.length, `${tc.name} sig count`).toBe(
          parsed.message.header.numRequiredSignatures
        );
      }
    });
  });

  describe("invalid TxV2 wire and rule cases (SolPQ invalid.json corpus)", () => {
    const invalidCases: Array<{
      name: string;
      build: () => Uint8Array;
      pattern: RegExp;
    }> = [
      {
        name: "Last byte missing",
        build: () => buildRawTxV2().wireBytes.subarray(0, -1),
        pattern: /Truncated ML-DSA-44 typed signature/,
      },
      {
        name: "One extra byte at the end",
        build: () => concat(buildRawTxV2().wireBytes, new Uint8Array([0])),
        pattern: /Trailing bytes/,
      },
      {
        name: "Unknown config bit set",
        build: () => buildRawTxV2({ mask: 0b101100, configWords: [200_000, 1 << 20, 0] }).wireBytes,
        pattern: /Unknown TransactionConfigMask bits/,
      },
      {
        name: "High unknown config bit 31 set",
        build: () => buildRawTxV2({ mask: 0x8000_0000, configWords: [0] }).wireBytes,
        pattern: /Unknown TransactionConfigMask bits/,
      },
      {
        name: "Only half of the priority fee set (bit 0)",
        build: () => buildRawTxV2({ mask: 0b01101, configWords: [1, 200_000, 1 << 20] }).wireBytes,
        pattern: /Invalid priority fee config mask bits/,
      },
      {
        name: "Only half of the priority fee set (bit 1)",
        build: () => buildRawTxV2({ mask: 0b01110, configWords: [1, 200_000, 1 << 20] }).wireBytes,
        pattern: /Invalid priority fee config mask bits/,
      },
      {
        name: "Unknown signature type (0x09)",
        build: () =>
          buildRawTxV2({
            overrideSlots: (_msg, slots) => {
              const bad = new Uint8Array(slots[0]!);
              bad[0] = 0x09;
              return [bad];
            },
          }).wireBytes,
        pattern: /Unknown signature scheme discriminant/,
      },
      {
        name: "Reserved signature type (FN-DSA-512 0x02)",
        build: () =>
          buildRawTxV2({
            overrideSlots: (_msg, slots) => {
              const bad = new Uint8Array(slots[0]!);
              bad[0] = SIGNATURE_SCHEME_FN_DSA_512;
              return [bad];
            },
          }).wireBytes,
        pattern: /Unknown signature scheme discriminant/,
      },
      {
        name: "65 accounts",
        build: () => buildRawTxV2({ accounts: 65 }).wireBytes,
        pattern: /at most 64 account keys/,
      },
      {
        name: "65 instructions",
        build: () =>
          buildRawTxV2({
            instructions: Array.from({ length: 65 }, () => ({})),
          }).wireBytes,
        pattern: /at most 64 instructions/,
      },
      {
        name: "13 signatures",
        build: () => buildRawTxV2({ signers: 13, accounts: 15 }).wireBytes,
        pattern: /at most 12 required signatures/,
      },
      {
        name: "No signers",
        build: () => buildRawTxV2({ signers: 0 }).wireBytes,
        pattern: /at least 1 signature/,
      },
      {
        name: "Read-only fee payer",
        build: () => buildRawTxV2({ readonlySigned: 1 }).wireBytes,
        pattern: /fee payer must be writable/,
      },
      {
        name: "Header counts more accounts than exist",
        build: () => buildRawTxV2({ readonlyUnsigned: 3 }).wireBytes,
        pattern: /Header account counts.*exceed/,
      },
      {
        name: "numRequiredSignatures exceeds accountKeys length",
        build: () =>
          buildRawTxV2({
            signers: 2,
            accounts: 1,
            readonlyUnsigned: 0,
            instructions: [],
          }).wireBytes,
        pattern: /numRequiredSignatures.*exceeds/,
      },
      {
        name: "Same account listed twice",
        build: () => buildRawTxV2({ duplicateAccount: true }).wireBytes,
        pattern: /Duplicate account key/,
      },
      {
        name: "Program index out of range",
        build: () => buildRawTxV2({ instructions: [{ programIdIndex: 3 }] }).wireBytes,
        pattern: /programIdIndex.*out of range/,
      },
      {
        name: "Fee payer used as the program",
        build: () => buildRawTxV2({ instructions: [{ programIdIndex: 0 }] }).wireBytes,
        pattern: /fee payer \(index 0\) as programIdIndex/,
      },
      {
        name: "Account index out of range",
        build: () => buildRawTxV2({ instructions: [{ accounts: [0, 3] }] }).wireBytes,
        pattern: /account key index.*out of range/,
      },
      {
        name: "Heap size not a multiple of 1,024",
        build: () =>
          buildRawTxV2({
            mask: 0b11100,
            configWords: [200_000, 1 << 20, 64 * 1024 + 1],
          }).wireBytes,
        pattern: /heapSize must be a multiple of 1024/,
      },
      {
        name: "Larger than 8,192 bytes (8,193 bytes)",
        build: () => {
          const base = buildRawTxV2().wireBytes.length;
          return buildRawTxV2({ instructions: [{ dataLen: 12 + (MAX_TX_V2_SIZE - base + 1) }] })
            .wireBytes;
        },
        pattern: /exceeds SIMD-0742 limit/,
      },
      {
        name: "Larger than 8,192 bytes (12,078 bytes)",
        build: () => buildRawTxV2({ instructions: [{ dataLen: 8192 }] }).wireBytes,
        pattern: /exceeds SIMD-0742 limit/,
      },
      {
        name: "Public key does not match the address",
        build: () =>
          buildRawTxV2({
            overrideSlots: (msg) => [signSlot(pqOther, msg, pqPayer.addressBytes)],
          }).wireBytes,
        pattern: /Derived ML-DSA-44 PDA does not match/,
      },
    ];

    for (const tc of invalidCases) {
      it(`rejects invalid case: ${tc.name}`, () => {
        const wireBytes = tc.build();
        expect(() => deserializeTransactionV2(wireBytes)).toThrow(tc.pattern);
        expect(() => inspectTransactionV2Bytes(wireBytes)).toThrow(tc.pattern);
      });
    }

    it("supports allowOversize opt-in on deserializeTransactionV2 and inspectTransactionV2Bytes", () => {
      const { wireBytes } = buildRawTxV2({ instructions: [{ dataLen: 8192 }] });
      expect(wireBytes.length).toBeGreaterThan(MAX_TX_V2_SIZE);
      expect(() => deserializeTransactionV2(wireBytes)).toThrow(/exceeds SIMD-0742 limit/);
      expect(() => inspectTransactionV2Bytes(wireBytes)).toThrow(/exceeds SIMD-0742 limit/);

      const parsed = deserializeTransactionV2(wireBytes, { allowOversize: true });
      expect(serializeTransactionV2(parsed, { allowOversize: true })).toEqual(wireBytes);
      expect(verifyTransactionV2Signatures(parsed).valid).toBe(true);
      expect(inspectTransactionV2Bytes(wireBytes, { allowOversize: true }).totalBytes).toBe(
        wireBytes.length
      );
    });
  });

  describe("serializer, deserializer, and truncation consistency", () => {
    it("rejects invalid messages consistently in validateMessageV2 and serializeMessageV2", () => {
      const invalidMessages: Array<{ label: string; msg: MessageV2; pattern: RegExp }> = [
        {
          label: "zero required signers",
          msg: makeValidMessage({
            header: { numRequiredSignatures: 0, numReadonlySignedAccounts: 0, numReadonlyUnsignedAccounts: 1 },
          }),
          pattern: /at least 1 signature/,
        },
        {
          label: "read-only fee payer",
          msg: makeValidMessage({
            header: { numRequiredSignatures: 1, numReadonlySignedAccounts: 1, numReadonlyUnsignedAccounts: 1 },
          }),
          pattern: /fee payer must be writable/,
        },
        {
          label: "duplicate account key",
          msg: makeValidMessage({
            accountKeys: [pqPayer.addressBytes, new Uint8Array(pqPayer.addressBytes), SYSTEM_PROGRAM_ID_BYTES],
          }),
          pattern: /Duplicate account key/,
        },
        {
          label: "fee payer as programIdIndex",
          msg: makeValidMessage({
            instructions: [{ programIdIndex: 0, accountKeyIndexes: new Uint8Array([0]), data: new Uint8Array(0) }],
          }),
          pattern: /fee payer \(index 0\) as programIdIndex/,
        },
        {
          label: "out-of-range programIdIndex",
          msg: makeValidMessage({
            instructions: [{ programIdIndex: 3, accountKeyIndexes: new Uint8Array([0]), data: new Uint8Array(0) }],
          }),
          pattern: /programIdIndex.*out of range/,
        },
        {
          label: "out-of-range accountKeyIndexes",
          msg: makeValidMessage({
            instructions: [{ programIdIndex: 2, accountKeyIndexes: new Uint8Array([0, 9]), data: new Uint8Array(0) }],
          }),
          pattern: /account key index.*out of range/,
        },
        {
          label: "non-1024-aligned heapSize",
          msg: makeValidMessage({ config: { heapSize: 65537 } }),
          pattern: /heapSize must be a multiple of 1024/,
        },
        {
          label: "negative priorityFee",
          msg: makeValidMessage({ config: { priorityFee: -1n } }),
          pattern: /priorityFee must be a u64 bigint/,
        },
      ];

      for (const tc of invalidMessages) {
        expect(() => validateMessageV2(tc.msg), tc.label).toThrow(tc.pattern);
        expect(() => serializeMessageV2(tc.msg), tc.label).toThrow(tc.pattern);
      }
    });

    it("rejects mismatched ML-DSA-44 signer PDA on serializeTransactionV2", () => {
      const msg = makeValidMessage();
      const msgBytes = serializeMessageV2(msg);
      const wrongSig = signEntry(pqOther, msgBytes);
      expect(() => serializeTransactionV2({ message: msg, signatures: [wrongSig] })).toThrow(
        /Derived ML-DSA-44 PDA does not match/
      );
    });

    it("rejects truncated headers, sections, wrong version prefix, and invalid offsets", () => {
      const { messageBytes, wireBytes } = buildRawTxV2({
        mask: 0b11111,
        configWords: [1, 0, 200_000, 1 << 20, 64 * 1024],
      });

      expect(() => deserializeMessageV2(messageBytes.subarray(0, 41))).toThrow(
        /Truncated V2 message header/
      );
      expect(() => deserializeMessageV2(messageBytes, -1)).toThrow(/Invalid startOffset/);
      expect(() => deserializeMessageV2(messageBytes, messageBytes.length + 1)).toThrow(
        /Invalid startOffset/
      );
      expect(() => deserializeTypedSignature(wireBytes, -1)).toThrow(/Truncated typed signature/);

      const wrongPrefix = new Uint8Array(messageBytes);
      wrongPrefix[0] = 0x81; // V1 prefix
      expect(() => deserializeMessageV2(wrongPrefix)).toThrow(/Expected V2 prefix 0x82/);

      // Truncated account keys (42 + 10 bytes < 42 + 3*32)
      expect(() => deserializeMessageV2(messageBytes.subarray(0, 52))).toThrow(
        /Truncated V2 message account keys/
      );
      // Truncated priorityFee config (42 + 96 + 4 bytes < +8)
      expect(() => deserializeMessageV2(messageBytes.subarray(0, 42 + 96 + 4))).toThrow(
        /Truncated priorityFee config/
      );
      // Truncated instruction headers
      expect(() => deserializeMessageV2(messageBytes.subarray(0, 42 + 96 + 20 + 2))).toThrow(
        /Truncated V2 instruction headers/
      );
      // Truncated instruction body
      expect(() => deserializeMessageV2(messageBytes.subarray(0, messageBytes.length - 1))).toThrow(
        /Truncated V2 instruction body/
      );
    });
  });
});
