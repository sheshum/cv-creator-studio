import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      // The core folders. Only these have coverage minimums. Before adding one, write its tests.
      include: ["lib/sections/**"],
      // Branches are lower, so that not every rare edge case needs a test.
      // Every file must meet them, so a well-tested file can't hide an untested one.
      thresholds: { lines: 90, functions: 90, branches: 80, perFile: true },
      // No report files, so ESLint has nothing extra to check.
      reporter: ["text"],
    },
  },
});
