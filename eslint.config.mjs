import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".portfolio-local/**",
      "dev/**",
      ".audit/**",
      "REVIEW/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // Generated circuit-board trace data: one enormous path expression that
      // overflows the ESLint parser's stack. Art data, nothing to lint.
      "src/components/08_CircuitBoardArt.ts",
    ],
  },
];

export default eslintConfig;
