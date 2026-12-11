# 5. EF Core migrations applied on API startup

## Status
Accepted

## Context
The schema must be kept in step with the deployed code without a separate release step.

## Decision
The API calls `Database.Migrate()` at startup, before it begins serving requests. Migrations are EF Core migrations checked into `api/Vrtx.Api/Migrations`.

## Consequences
- Deploys need no manual migration step.
- Safe while there is a single API instance; with multiple replicas, concurrent migrators and old-code-on-new-schema windows become a risk.
- Revisit (for example a release-phase migration job) if scaling to multiple replicas.
