# 6. just as the task runner

## Status
Accepted

## Context
The repo mixes a .NET API, a Node (Next.js) frontend and Docker services. Running it locally meant remembering commands from three toolchains, each from a different directory.

## Decision
A `justfile` at the repo root is the one entry point for local work: `services`, `api`, `api-test`, `web`, `web-lint` and `setup`. Recipes stay independent; none runs another first. There is no migration recipe, because the API migrates on startup (ADR 0005).

## Consequences
- One place, from the root, to start or test any part of the stack.
- npm scripts stay inside `web/`; no root `package.json` to hold commands for .NET and Docker.
- None of Make's quirks (tab-sensitive recipes, `.PHONY`, file-target semantics).
- Contributors install `just` in addition to Docker, the .NET SDK and Node.
