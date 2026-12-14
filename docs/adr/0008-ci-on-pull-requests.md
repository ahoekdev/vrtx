# 8. CI on pull requests

## Status
Accepted

## Context
Checks only ran when someone remembered to run them locally. The generated web client (ADR 7) needs a check that a stale spec or a breaking API change is caught before merge.

## Decision
A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on pull requests into `main`, `develop` and `feature/**` and calls the same `just` recipes used locally (ADR 6): `api-spec-check`, `web-typecheck`, `web-lint` and `api-test`. It does not run on pull requests into other branches, nor on pushes to `main`, which is protected from direct pushes.

The job runs only the checks a pull request can affect. A first step diffs the merge commit against the base branch: API checks (`api-spec-check`, `api-format-check`, `api-test`) run when `api/` or `web/openapi.json` changed; web checks (`npm ci` and the `web-*` recipes) run when `web/` or `api/` changed, because an API change can change the spec and the generated client. A change to `ci.yml` or the `justfile` runs everything. The workflow has no `paths` filter: `ci` is a required check (ADR 14), and a workflow that skips itself never reports it, so the pull request could not merge.

A feature split into sub-issues gets a parent branch `feature/<issue>-<slug>` off `develop`; the sub-issue pull requests stack on it. The ruleset that protects `develop` also covers `feature/**/*`, so merging into a parent branch requires a passing `ci` too.

## Consequences
- A failing check blocks the pull request; locally, the same recipe reproduces it.
- `api-test` needs Docker, which GitHub's Ubuntu runners provide.
- A pull request that touches neither `api/` nor `web/` (docs, other workflows) passes `ci` without building anything.
- A file outside `api/` and `web/` that a check reads, other than the `justfile`, triggers nothing when it changes; add it to the changes step.
- A pull request checked against an older `main` can still merge into a newer one; requiring branches to be up to date before merging closes that gap.
