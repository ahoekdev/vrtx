# Railway Infrastructure as Code Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Describe the live Railway `production` environment in `.railway/railway.ts`, show its plan on every PR, and fail CI on drift. Applying stays manual.

**Architecture:** `railway config pull` generates the file from the live project. The Railway CLI and TypeScript SDK are root devDependencies, so `just railway-plan` runs the same locally and in CI. A separate `railway` job in `ci.yml` runs the plan with a production project token and decides pass/fail from the exit code and whether the PR touched `.railway/`.

**Tech Stack:** Railway IaC (`railway` npm SDK 3.x, `@railway/cli` 5.x), just, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-17-railway-iac-design.md` · Issue #103

## Global Constraints

- Commits: `type(scope): summary (#103)`.
- Node: the SDK needs Node >= 22; the repo uses Node 26 (`web/.nvmrc`).
- No secret values in git. `Resend__ApiKey` and `ConnectionStrings__Default` stay `preserve()`.
- Never run `railway config apply` in this work: the file must match production, so there is nothing to apply.
- The new CI job must not be part of the required `ci` job.
- Railway project: `vrtx` (`81d0b1af-d63e-49b0-8fa6-b670be59bcca`), environment `production`.
- Pulling and planning need network access to `backboard.railway.com` and a Railway token.

## Review Focus

- Secret values in the pulled file: grep the file for the Resend key prefix (`re_`) and `Password=` before committing; both must be absent.
- Postgres and its volume missing from the file: the plan would show them as "destroy". The zero-change plan in Task 1 is the guard; a plan showing any destroy is a stop.
- The `RAILWAY_TOKEN` secret absent (forks, Dependabot PRs): the job must skip, not fail. Task 2 covers it.
- Exit code 2 on a PR that changes `.railway/`: must pass. Exit code 2 on a PR that doesn't: must fail. Task 2 step 4 checks both.
- The plan printing secret values in CI logs: never pass `--show-values` in CI.

---

### Task 1: The configuration file and the plan recipe

**Files:**
- Create: `.railway/railway.ts` (generated)
- Modify: `package.json`, `package-lock.json` (root)
- Modify: `justfile`

**Interfaces:**
- Produces: `just railway-plan *args`, which runs `npx railway config plan {{args}}` from the repo root.

- [ ] **Step 1: Add the devDependencies**

Run at the repo root: `npm install --save-dev railway @railway/cli`
Expected: both appear under `devDependencies` in `package.json`; `npx railway --version` prints a version.

- [ ] **Step 2: Authenticate and link**

Authenticate with `RAILWAY_TOKEN` set to a project token for `vrtx`/`production` (or `railway login` locally). Check the right flag for choosing the environment with `npx railway config plan --help`.
Expected: `npx railway status` names project `vrtx`, environment `production`.

- [ ] **Step 3: Pull**

Run: `npx railway config pull` (no `--include-variables`).
Expected: `.railway/railway.ts` exists with services `web`, `api`, the Postgres database and its volume, the `vrtx-tours.com` domain on `web`, and `/health` on `api`.

- [ ] **Step 4: Check for secrets**

Run: `grep -nE 're_[A-Za-z0-9]|Password=' .railway/railway.ts`
Expected: no output.

- [ ] **Step 5: Add the recipe to `justfile`**

Next to the other checks, with a one-line comment that points to ADR 0023: `railway-plan *args:` runs `npx railway config plan {{args}}`.

- [ ] **Step 6: Plan shows no changes**

Run: `just railway-plan --detailed-exit-code; echo "exit $?"`
Expected: `Plan: 0 to add, 0 to change, 0 to destroy` and `exit 0`. If the plan shows any change, fix the file (not Railway) until it is zero. If it shows a destroy, stop and report.

- [ ] **Step 7: Commit**

```bash
git add .railway/railway.ts package.json package-lock.json justfile
git commit -m "feat(infra): describe Railway production in .railway/railway.ts (#103)"
```

### Task 2: Plan in CI

**Files:**
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: `just railway-plan` (Task 1); repo secret `RAILWAY_TOKEN`.

- [ ] **Step 1: Add a job `railway` next to `ci`**

- `actions/checkout` with `fetch-depth: 2`, so `HEAD^1` is the PR base (CI checks out the PR merge commit).
- `actions/setup-node` with `node-version-file: web/.nvmrc`, npm cache on the root `package-lock.json`, `extractions/setup-just`, then `npm ci` at the root.
- Job-level `env: RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}`. Every step after checkout has `if: env.RAILWAY_TOKEN != ''`, so the job skips without the secret.
- The plan step, in bash, without `set -e` around the plan:
  - Run `just railway-plan --detailed-exit-code`, tee the output into a fenced block in `$GITHUB_STEP_SUMMARY`, and keep the exit code.
  - 0: pass. 2: pass if `git diff --quiet HEAD^1 HEAD -- .railway` reports changes, else print "Railway differs from .railway/railway.ts: drift" and fail. Anything else: fail.
- Top-of-file comment: mention the job and ADR 0023.

- [ ] **Step 2: Lint the workflow**

Run: `npx --yes actionlint .github/workflows/ci.yml` if available; otherwise `python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/ci.yml'))"`.
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci(infra): show the Railway plan on PRs and fail on drift (#103)"
```

- [ ] **Step 4: Verify on GitHub** (after the user adds `RAILWAY_TOKEN`)

The user adds the repo secret. On the PR for this branch, which changes `.railway/`, the `railway` job passes with a zero-change plan in the summary. Then a person changes a harmless setting in the dashboard and re-runs the job: still passes, because this PR touches `.railway/`. A PR that does not touch `.railway/` would fail; check by reasoning or a throwaway PR only if the user wants it. Revert the dashboard change.

### Task 3: ADR and docs

**Files:**
- Create: `docs/adr/0023-railway-infrastructure-as-code.md`
- Modify: `AGENTS.md`

- [ ] **Step 1: Write ADR 0023** in the house format (Status, Context, Decision, Consequences; see `docs/adr/0019-data-protection-keys-in-postgres.md`). It covers:
  - Native Railway IaC over Terraform (no official provider) and over `railway.json`, which is deprecated.
  - CI plans and never applies, so CI can never delete Postgres.
  - Drift fails the `railway` job. It isn't required, so a Railway outage doesn't block merges.
  - Secrets stay `preserve()`.
  - Apply by hand after the change is on `main`, kept backward compatible like migrations (ADR 0005).

- [ ] **Step 2: Add to AGENTS.md › Commands** one line: "Railway infra: `.railway/railway.ts`; preview with `just railway-plan`; apply by hand with `npx railway config apply` after the change is on `main`, never from CI (ADR 0023)".

- [ ] **Step 3: Commit**

```bash
git add docs/adr/0023-railway-infrastructure-as-code.md AGENTS.md
git commit -m "docs(infra): ADR 0023 Railway infrastructure as code (#103)"
```
