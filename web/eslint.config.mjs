import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Hook results stay one object, named after the hook without `use` (AGENTS.md).
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "VariableDeclarator[id.type='ObjectPattern'] > CallExpression[callee.name=/^use[A-Z]/]",
          message:
            "Don't destructure a hook's result: name it after the hook without `use` and use dot notation.",
        },
        {
          selector:
            ":function > :matches(ObjectPattern, Identifier) > TSTypeAnnotation > TSTypeLiteral",
          message:
            "Describe props and parameters in an interface above the function, not inline.",
        },
      ],
      // An interface for object shapes; a type only where it must be (unions, mapped types, aliases).
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      // Built-in, packages, the app (@/), then relative; alphabetical within each group, a blank line between groups (ADR 0022).
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
          ],
          alphabetize: { order: "asc" },
          "newlines-between": "always",
        },
      ],
    },
  },
  // Playwright fixtures' `use` is not React's hook.
  {
    files: ["e2e/**"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  // Last: turns off style rules that would fight Prettier.
  prettier,
  // After prettier, which switches curly off; "all" doesn't fight it. Braces after if, else and loops (#90).
  { rules: { curly: ["error", "all"] } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Orval output (ADR 0007).
    "lib/api/__generated__/**",
  ]),
]);

export default eslintConfig;
