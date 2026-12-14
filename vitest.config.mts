import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      // Built into the CloudFront Functions runtime, not an npm package.
      cloudfront: fileURLToPath(new URL("./tests/mocks/cloudfront.ts", import.meta.url)),
    },
  },
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    exclude: ["**/node_modules/**", "**/.trunk/**", "**/tests/**/*.spec.ts", "**/themes/**"],
    setupFiles: ["./tests/setup.ts"],
    reporters: process.env.CI ? ["default", ["junit", { outputFile: "./vitest.xml" }]] : ["verbose"],
    /* Fail the build on CI if you accidentally left test.only in the source code. */
    allowOnly: !process.env.CI,
  },
});
