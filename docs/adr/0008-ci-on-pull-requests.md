# 8. CI on pull requests

## Status
Accepted

## Context
Checks only ran when someone remembered to run them locally. The generated web client (ADR 7) needs a check that a stale spec or a breaking API change is caught before merge.

## Decision
A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on pull requests into `main` and `develop` and calls the same `just` recipes used locally (ADR 6): `api-spec-check`, `web-typecheck`, `web-lint` and `api-test`. It does not run on pull requests into other branches, nor on pushes to `main`, which is protected from direct pushes.

## Consequences
- A failing check blocks the pull request; locally, the same recipe reproduces it.
- `api-test` needs Docker, which GitHub's Ubuntu runners provide.
- A pull request checked against an older `main` can still merge into a newer one; requiring branches to be up to date before merging closes that gap.
