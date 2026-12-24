import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const lineLimit = (max) => ({ max, skipBlankLines: true, skipComments: true });

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Complexity limits, explained in docs/adr/0006-limit-code-complexity-with-eslint.md.
  // Limits that existing code breaks are warnings until that code is fixed.
  {
    rules: {
      complexity: ["warn", 10],
      "max-depth": ["error", 3],
      "max-nested-callbacks": ["error", 3],
      "max-lines-per-function": ["error", lineLimit(60)],
    },
  },
  {
    // Markup takes many lines without adding logic.
    files: ["**/*.tsx"],
    rules: {
      "max-lines-per-function": ["warn", lineLimit(120)],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
