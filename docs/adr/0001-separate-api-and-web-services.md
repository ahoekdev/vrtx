# 1. .NET API and Next.js web as separate services in one repo

## Status
Accepted

## Context
We need a data API and a server-rendered web UI, deployed on Railway. Both change together, so one repo is simpler than two.

## Decision
A .NET minimal API (`api/`) and a Next.js App Router web app with SSR (`web/`) live in one repo as plain folders, each deployed as its own Railway service. No workspace tooling (no npm/pnpm workspaces, no monorepo build tool).

## Consequences
- Each service builds, deploys and scales independently.
- Atomic commits across API and web.
- No shared tooling means no shared code; contracts are kept in sync by hand until that hurts.
