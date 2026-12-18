# 23. Data Protection keys encrypted with a certificate

## Status
Accepted

## Context
The Data Protection keys in Postgres (ADR 19) sign login cookies (ADR 20) and confirmation links. Stored readable, anyone who can read the database, a dump or a backup can forge a login cookie for any user (#73). Identity's `/auth/manage/info` already needs a login, and more endpoints will.

## Decision
- **Encrypted with an X.509 certificate** (`ProtectKeysWithCertificate`), in `DataProtection/DataProtectionServices.cs`. On Linux the framework's only other way is a cloud key vault, which would need a cloud account next to Railway. Stealing the keys now takes the database and the `api` service's variables.
- **One PEM variable, no password:** `DataProtection__Certificate` on `api` holds the certificate and its private key. A password stored next to it in the same variables would protect nothing.
- **`just dp-cert`** prints a new self-signed certificate: RSA 3072 (key encryption takes RSA), valid 10 years. Data Protection doesn't check the validity dates, so an expired certificate keeps working; there is no deadline to rotate. You paste the output into Railway yourself, so the private key is never in a chat or a log, and nobody keeps a copy: losing it only logs everyone out.
- **Required outside Development.** Without the variable, the API refuses to start, so a forgotten variable can't quietly store readable keys. In Development (`just api`, the e2e tests, the test suite) the keys stay unencrypted.
- **Rotation without logging everyone out:** `DataProtection__PreviousCertificate`, also optional, decrypts keys the old certificate encrypted (`UnprotectKeysWithAnyCertificate`).

### Rolling out
1. Before merging: run `just dp-cert` and set its output as `DataProtection__Certificate` on `api` in Railway. Without it the new deploy fails to start and Railway keeps the old one running.
2. Deploy.
3. Delete the keys stored before encryption, then restart `api` so it drops the one it has loaded and creates an encrypted key. Everyone is logged out and pending confirmation links stop working.
   ```sql
   DELETE FROM data_protection_keys WHERE xml NOT LIKE '%encryptedSecret%';
   ```

### Rotating the certificate
- **Planned** (for example, moving to a new certificate): move the current value to `DataProtection__PreviousCertificate`, set a new `just dp-cert` as `DataProtection__Certificate`. New keys are encrypted with the new certificate. Remove the previous one after 104 days: up to 90 for the last key it encrypted to expire, plus 14 for the cookies that key signed.
- **Leaked**: anyone holding the old certificate and the database can still read the old keys, so don't keep them. Set a new `DataProtection__Certificate`, delete every row in `data_protection_keys`, then restart `api`. Everyone is logged out.

## Consequences
- Database backups and dumps no longer hold usable keys; the certificate in Railway's variables is now the secret.
- Running the API locally as Production (to try Resend, ADR 12) also needs `DataProtection__Certificate="$(just dp-cert)"`.
- A lost certificate logs everyone out and voids pending confirmation links.
