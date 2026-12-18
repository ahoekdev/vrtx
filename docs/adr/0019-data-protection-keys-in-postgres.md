# 19. Data Protection keys in Postgres

## Status
Accepted. Its "Unencrypted for now" point is superseded by ADR 23, which encrypts the keys.

## Context
ASP.NET Data Protection keys sign Identity's email confirmation links and, once people log in (#75), their login cookies. By default the API keeps the keys in its container's filesystem. Every Railway deploy starts a fresh container, so every deploy voids the confirmation links in flight and would log everyone out.

## Decision
- **The keys live in Postgres**, in `data_protection_keys`, through `PersistKeysToDbContext<AppDb>()` (`AppDb` implements `IDataProtectionKeyContext`). The table is the library's own entity, so its key is an `int`, not a UUIDv7 (ADR 2).
- **Registered in `Program.cs`, skipped while generating the OpenAPI spec**: Data Protection loads its keys at startup, and spec generation has no database.
- **Unencrypted for now.** Anyone who can read the database can forge a login cookie for any user. While nothing requires a login, that gets them nothing, and encrypting the keys means a certificate in Railway plus a rotation plan. #73 encrypts them before the first endpoint or page that requires a login.

## Consequences
- Confirmation links and sessions survive deploys and restarts.
- Database backups and dumps hold the keys, so treat them as secrets until #73 (ADR 23).
- Data Protection reads the key ring from Postgres at startup and refreshes it periodically; one small table.
