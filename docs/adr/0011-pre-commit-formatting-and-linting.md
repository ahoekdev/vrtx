# 11. Pre-commit formatting and linting

## Status
Accepted

## Context
Only Claude Code formatted web files, through an edit hook in `.claude/settings.json`. People and other agents could commit unformatted code, and CI (ADR 8) did not check formatting.

## Decision
- A Husky `pre-commit` hook (`web/.husky/pre-commit`) runs lint-staged: Prettier and ESLint on staged web files only, so the hook stays fast. `npm install` installs the hook through the `prepare` script; Git's root is the repo root, so it runs `cd .. && husky web/.husky`.
- `eslint-config-prettier` is the last item in `web/eslint.config.mjs`: ESLint checks logic, Prettier owns style.
- CI runs `just web-format-check` (`prettier . --check`), because a hook can be skipped with `--no-verify`.
- `.vscode/settings.json` formats on save with Prettier.
- The Claude Code edit hook in `.claude/settings.json` is removed: Claude's commits go through the same pre-commit hook, so pushed code is formatted.

## Consequences
- Unformatted code fails CI; `just web-format` fixes it.
- ESLint runs with `--max-warnings 0` in the hook and in CI: a warning blocks a commit and fails the pull request.
- The Orval output is in `.prettierignore`: it is gitignored and regenerated.
