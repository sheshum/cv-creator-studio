import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      // The core folders. Only these have a coverage minimum. Before adding one, write its tests.
      include: ["lib/sections/**"],
      thresholds: { lines: 90 },
      // No report files, so ESLint has nothing extra to check.
      reporter: ["text"],
    },
  },
});
