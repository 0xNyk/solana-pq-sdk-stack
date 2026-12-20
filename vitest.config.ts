import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@solana/wallet-standard-pq": path.resolve(__dirname, "packages/wallet-standard-pq/src/index.ts"),
      "@solana/siws-pq": path.resolve(__dirname, "packages/siws-pq/src/index.ts"),
      "@solana/anchor-pq": path.resolve(__dirname, "packages/anchor-pq/src/index.ts"),
    },
  },
  test: {
    include: ["packages/*/test/**/*.test.ts", "demo/test/**/*.test.ts"],
    testTimeout: 30000,
  },
});
