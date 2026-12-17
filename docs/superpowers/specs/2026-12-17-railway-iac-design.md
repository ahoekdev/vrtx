# Railway infrastructure as code: design

## Intent
Record the Railway production setup (services, Postgres, build and deploy settings, domains, variable names) in the repo, so infra changes are reviewed in PRs like code, dashboard drift is caught, and the project could be rebuilt from the file.

## Goals
- `.railway/railway.ts` (Railway's native IaC) describes the live `production` environment: `web`, `api`, `Postgres` and its volume.
- Every PR shows the Railway plan; CI flags drift between the file and Railway.
- An ADR records the decision.

## Non-goals
- Applying from CI. A person runs `railway config apply` by hand after reading the plan.
- Staging or PR preview environments.
- Terraform or any other tool.

## Anti-goals
- Anything that can delete Postgres or its data without a person reading the plan first.
- Secret values in git.

## Approaches
- **Leave as is** (dashboard only): no cost, no review or drift detection.
- **Full IaC, apply on merge** (official GitHub Action): changes flow automatically, but CI can delete a resource dropped from the file, including the database.
- **Middle path (picked):** file in git, plan in CI, apply by hand. Review and drift detection without giving CI the power to destroy anything. Adding apply-on-merge later is a small step.

## Decided
- Generate the file with `railway config pull` from the live project, not by hand. Secrets (`Resend__ApiKey`, `ConnectionStrings__Default`) stay as `preserve()`; non-secret values may be inlined.
- `railway config plan` against `production` right after the pull must show no changes; that is the acceptance check.
- CI runs `railway config plan --detailed-exit-code` on PRs and writes the plan to the job summary.
  - Exit 0: pass.
  - Exit 2 (changes pending): pass when the PR changes `.railway/` (the change is the point of the PR); fail otherwise (that is drift).
  - Any other exit: fail.
- Apply by hand, after the change is on `main`. Like migrations, keep infra changes backward compatible with the code running at the time.

## Calls made (correct if wrong)
- The `railway` npm package goes in the root `package.json` as a devDependency, next to `lefthook`, since `.railway/` sits at the root.
- The plan runs as its own job in `ci.yml`, not inside the required `ci` job: a Railway outage or a missing token should not block merges. Drift shows as a red job, not a blocked PR.
- CI authenticates with a Railway project token scoped to `production`, stored as the repo secret `RAILWAY_TOKEN`. The job skips when the secret is absent.
- A `just` recipe for plan, so it runs the same locally and in CI.
- New ADR: `0023-railway-infrastructure-as-code.md`. The README or AGENTS.md gets one line on running plan and apply.

## Left to the builder
- How the CLI gets installed in CI (npm package or the official action) and its exact flags, from the Railway docs.
- Exact token type the CLI needs for `plan`.
