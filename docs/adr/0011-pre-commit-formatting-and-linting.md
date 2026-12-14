# 11. Pre-commit formatting and linting

## Status
Accepted

## Context
Only Claude Code formatted web files, through an edit hook in `.claude/settings.json`. People and other agents could commit unformatted code, and CI (ADR 8) did not check formatting of either the web app or the API.

## Decision
- [Lefthook](https://lefthook.dev) runs a `pre-commit` hook configured in `lefthook.yml` at the repo root, with one job per folder:
  - `web/`: Prettier and ESLint on staged web files; Prettier and stylelint on staged CSS files.
  - `api/`: `dotnet format whitespace` on staged C# files. Full `dotnet format` loads the solution and takes about 25 seconds, too slow for a hook.
  Each job runs in its folder (`root`) on that folder's staged files only, with paths relative to it, and re-stages what it fixed (`stage_fixed`).
- Lefthook rather than Husky + lint-staged: one config for both the web app and the API, and the API's hook does not depend on JS config files in `web/`. Lefthook is the only dependency of a private root `package.json`: `npm install` at the root (`just setup`) installs it and the Git hooks, so neither the API nor its hook depends on `web/`. `assert_lefthook_installed: true` makes an installed hook fail the commit when the binary is missing, instead of skipping it.
- `eslint-config-prettier` is the last item in `web/eslint.config.mjs`: ESLint checks logic, Prettier owns style.
- stylelint lints CSS with `stylelint-config-standard` and `stylelint-config-css-modules` (`web/stylelint.config.mjs`), set up before the first CSS Module so those start clean. Since stylelint 15 it has no formatting rules, so it needs no Prettier config. CI runs it with `just web-stylelint`.
- CI runs `just web-format-check` (`prettier . --check`) and `just api-format-check` (`dotnet format --verify-no-changes`: whitespace, code style and analyzer fixes), because a hook can be skipped with `--no-verify`.
- `.vscode/settings.json` formats on save with Prettier.
- The Claude Code edit hook in `.claude/settings.json` is removed: Claude's commits go through the same pre-commit hook, so pushed code is formatted.

## Consequences
- C# style follows .NET's defaults until an `.editorconfig` is added.
- `dotnet-ef` is a local tool in `api/dotnet-tools.json`, so `dotnet ef` runs from `api/`; `just api-migrations-check` wraps the usual check.
- Unformatted code fails CI; `just web-format` fixes it.
- ESLint and stylelint run with `--max-warnings 0` in the hook and in CI: a warning blocks a commit and fails the pull request.
- The Orval output is in `.prettierignore`: it is gitignored and regenerated.
