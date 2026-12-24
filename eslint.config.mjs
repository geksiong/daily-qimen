import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The engine is pure calculation: the UI depends on it, never the reverse. Its tests may check copy against engine output.
    files: ["src/engine/**/*.{ts,tsx}"],
    ignores: ["src/engine/**/__tests__/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          { regex: "^(@/|(\\.{1,2}/)+)(app|components|content|lib)(/|$)", message: "Engine code must not import from the UI, content or lib layers." },
          { regex: "^(react|react-dom|next)(/|$)", message: "Engine code must not import React or Next.js." },
        ],
      }],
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
