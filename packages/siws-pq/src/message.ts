import type { SolanaSignInPQInput } from "@solana/wallet-standard-pq";

export interface SignInMessagePQFields extends SolanaSignInPQInput {
  readonly domain: string;
  readonly address: string;
}

export interface CreatedSignInMessagePQ {
  readonly fields: SignInMessagePQFields;
  readonly text: string;
  readonly bytes: Uint8Array;
}

const HEADER_SUFFIX = " wants you to sign in with your Solana account:";

/**
 * Constructs a canonical Sign-In With Solana (SIWS) message suitable for both
 * Ed25519 and SIMD-0759 ML-DSA-44 accounts.
 */
export function createSignInMessagePQ(fields: SignInMessagePQFields): CreatedSignInMessagePQ {
  if (!fields.domain || fields.domain.trim().length === 0) {
    throw new Error("SIWS domain is required");
  }
  if (!fields.address || fields.address.trim().length === 0) {
    throw new Error("SIWS address is required");
  }

  const lines: string[] = [`${fields.domain}${HEADER_SUFFIX}`, fields.address];

  if (fields.statement !== undefined && fields.statement.length > 0) {
    lines.push("", fields.statement);
  }

  const bodyFields: string[] = [];
  if (fields.uri) bodyFields.push(`URI: ${fields.uri}`);
  if (fields.version) bodyFields.push(`Version: ${fields.version}`);
  if (fields.chainId) bodyFields.push(`Chain ID: ${fields.chainId}`);
  if (fields.nonce) bodyFields.push(`Nonce: ${fields.nonce}`);
  if (fields.issuedAt) bodyFields.push(`Issued At: ${fields.issuedAt}`);
  if (fields.expirationTime) bodyFields.push(`Expiration Time: ${fields.expirationTime}`);
  if (fields.notBefore) bodyFields.push(`Not Before: ${fields.notBefore}`);
  if (fields.requestId) bodyFields.push(`Request ID: ${fields.requestId}`);
  if (fields.resources && fields.resources.length > 0) {
    bodyFields.push("Resources:");
    for (const resource of fields.resources) {
      bodyFields.push(`- ${resource}`);
    }
  }

  if (bodyFields.length > 0) {
    lines.push("", ...bodyFields);
  }

  const text = lines.join("\n");
  const bytes = new TextEncoder().encode(text);
  return { fields, text, bytes };
}

/**
 * Parses a canonical SIWS message back into structured fields.
 */
export function parseSignInMessagePQ(input: string | Uint8Array): SignInMessagePQFields {
  const text = typeof input === "string" ? input : new TextDecoder().decode(input);
  const lines = text.split("\n");
  if (lines.length < 2) {
    throw new Error("Invalid SIWS message: missing header or address line");
  }

  const headerLine = lines[0]!;
  if (!headerLine.endsWith(HEADER_SUFFIX)) {
    throw new Error("Invalid SIWS message header");
  }
  const domain = headerLine.slice(0, headerLine.length - HEADER_SUFFIX.length);
  const address = lines[1]!.trim();
  if (!domain || !address) {
    throw new Error("Invalid SIWS message: empty domain or address");
  }

  let statement: string | undefined;
  let uri: string | undefined;
  let version: string | undefined;
  let chainId: string | undefined;
  let nonce: string | undefined;
  let issuedAt: string | undefined;
  let expirationTime: string | undefined;
  let notBefore: string | undefined;
  let requestId: string | undefined;
  const resources: string[] = [];

  const fieldPrefixes = [
    "URI: ",
    "Version: ",
    "Chain ID: ",
    "Nonce: ",
    "Issued At: ",
    "Expiration Time: ",
    "Not Before: ",
    "Request ID: ",
    "Resources:",
  ];

  let idx = 2;
  if (idx < lines.length && lines[idx] === "") idx++;

  // Optional statement line(s) before structured fields
  if (
    idx < lines.length &&
    !fieldPrefixes.some((p) => lines[idx]!.startsWith(p))
  ) {
    const stmtLines: string[] = [];
    while (idx < lines.length && lines[idx] !== "") {
      stmtLines.push(lines[idx]!);
      idx++;
    }
    statement = stmtLines.join("\n");
    if (idx < lines.length && lines[idx] === "") idx++;
  }

  let inResources = false;
  for (; idx < lines.length; idx++) {
    const line = lines[idx]!;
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
    resources: resources.length > 0 ? resources : undefined,
  };
}
