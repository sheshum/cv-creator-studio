import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      // Only the core resume rules have a minimum. Before adding a folder, write its tests.
      include: ["lib/sections/**"],
      thresholds: { lines: 90 },
      // No report files, so ESLint has nothing extra to check.
      reporter: ["text"],
    },
  },
});
