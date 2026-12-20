import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(__dirname, "site");

mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.join(__dirname, "src", "main.ts")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2022"],
  minify: false,
  sourcemap: true,
  outfile: path.join(outDir, "app.js"),
  alias: {
    "@solana/wallet-standard-pq": path.join(root, "packages/wallet-standard-pq/src/index.ts"),
    "@solana/siws-pq": path.join(root, "packages/siws-pq/src/index.ts"),
    "@solana/anchor-pq": path.join(root, "packages/anchor-pq/src/index.ts"),
  },
});

copyFileSync(path.join(__dirname, "index.html"), path.join(outDir, "index.html"));
copyFileSync(path.join(__dirname, "src", "styles.css"), path.join(outDir, "styles.css"));
console.log("Built standalone PQ browser demo into:", outDir);
