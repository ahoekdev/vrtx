# 22. Import order

## Status
Accepted

## Context
Nothing checked the order of imports in the web app, so each file kept the order its imports were written in, or the order VS Code's "Organize Imports" left them in (sorted by path only).

## Decision
- ESLint's `import/order` rule (`web/eslint.config.mjs`) puts imports in groups: Node built-ins, packages, the app's own modules (`@/`), then relative paths. Within a group they are alphabetical. A blank line separates the groups, and none appears inside a group (`newlines-between: "always"`).
- `eslint-plugin-import` already comes with `eslint-config-next`, so the rule needs no new dependency.
- The pre-commit hook runs ESLint with `--fix` and re-stages the result, as it does for Prettier and stylelint (ADR 21), so imports are sorted on commit. CI (`just web-lint`) still fails on them, in case the hook was skipped.
- `.vscode/settings.json` runs ESLint's fixes on save (`source.fixAll.eslint`), with `web/` as ESLint's working directory, so the editor finds `web/eslint.config.mjs`.

Alternatives:
- `eslint-plugin-simple-import-sort`: simpler to configure, but a new dependency for what `import/order` already does.
- A Prettier plugin (`@ianvs/prettier-plugin-sort-imports`): sorts on every format, but adds a dependency and makes Prettier change code, not only format it (ADR 11 keeps checks in ESLint).

## Consequences
- Don't use VS Code's "Organize Imports": it sorts by path only, so ESLint would reorder its result again.
- The hook's `--fix` also applies ESLint's other automatic fixes to staged files.
