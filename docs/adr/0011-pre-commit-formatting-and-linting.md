# 11. Pre-commit formatting and linting

## Status
Accepted

## Context
Only Claude Code formatted web files, through an edit hook in `.claude/settings.json`. People and other agents could commit unformatted code, and CI (ADR 8) did not check formatting of either the web app or the API.

## Decision
- A Husky `pre-commit` hook (`web/.husky/pre-commit`) runs lint-staged from the repo root, so it finds one config per folder:
  - `web/.lintstagedrc.json`: Prettier and ESLint on staged web files.
  - `api/.lintstagedrc.mjs`: `dotnet format whitespace` on staged C# files. It turns lint-staged's absolute paths into relative ones, because `--include` only takes relative paths. Full `dotnet format` loads the solution and takes about 25 seconds, too slow for a hook.
  Only staged files are checked, so the hook stays fast. `npm install` installs the hook through the `prepare` script; Git's root is the repo root, so it runs `cd .. && husky web/.husky`.
- `eslint-config-prettier` is the last item in `web/eslint.config.mjs`: ESLint checks logic, Prettier owns style.
- CI runs `just web-format-check` (`prettier . --check`) and `just api-format-check` (`dotnet format --verify-no-changes`: whitespace, code style and analyzer fixes), because a hook can be skipped with `--no-verify`.
- `.vscode/settings.json` formats on save with Prettier.
- The Claude Code edit hook in `.claude/settings.json` is removed: Claude's commits go through the same pre-commit hook, so pushed code is formatted.

## Consequences
- C# style follows .NET's defaults until an `.editorconfig` is added.
- `dotnet-ef` is a local tool in `api/dotnet-tools.json`, so `dotnet ef` runs from `api/`; `just api-migrations-check` wraps the usual check.
- Unformatted code fails CI; `just web-format` fixes it.
- ESLint runs with `--max-warnings 0` in the hook and in CI: a warning blocks a commit and fails the pull request.
- The Orval output is in `.prettierignore`: it is gitignored and regenerated.
