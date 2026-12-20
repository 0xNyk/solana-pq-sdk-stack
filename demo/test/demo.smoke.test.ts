import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const siteDir = path.resolve(__dirname, "../site");

describe("Standalone Browser Demo Bundle", () => {
  it("produces self-contained HTML, CSS, and bundled JS assets in demo/site", () => {
    const htmlPath = path.join(siteDir, "index.html");
    const cssPath = path.join(siteDir, "styles.css");
    const jsPath = path.join(siteDir, "app.js");

    expect(existsSync(htmlPath)).toBe(true);
    expect(existsSync(cssPath)).toBe(true);
    expect(existsSync(jsPath)).toBe(true);

    const html = readFileSync(htmlPath, "utf8");
    const js = readFileSync(jsPath, "utf8");
    const jsSize = statSync(jsPath).size;

    expect(html).toContain("Post-Quantum Solana Wallet");
    expect(html).toContain("./app.js");
    expect(jsSize).toBeGreaterThan(20_000);
    // Ensure all workspace imports were bundled (no bare workspace specifiers left)
    expect(js).not.toContain('from "@solana/wallet-standard-pq"');
    expect(js).not.toContain('from "@solana/siws-pq"');
    expect(js).not.toContain('from "@solana/anchor-pq"');
  });
});
