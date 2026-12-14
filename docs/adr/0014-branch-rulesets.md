# 14. Branch rulesets on main, develop and feature branches

## Status
Accepted

## Context
ADR 8 says `main` is protected from direct pushes, but nothing enforced it: GitHub offers no branch protection or rulesets for private repositories on the free plan. Anyone could push to `main` or `develop`, or merge a pull request whose checks failed.

## Decision
- **The repository is public**, so GitHub rulesets are available.
- **Two rulesets, "Protect main" and "Protect develop"** (Settings → Rules → Rulesets). "Protect main" targets `main`; "Protect develop" targets `develop` and `feature/**/*` (which matches `feature/x` and `feature/x/y`), so feature branches get the same rules as `develop`. Both:
  - require a pull request for every change, so nobody pushes directly;
  - require the `ci` check (ADR 8), accepted only from GitHub Actions;
  - block force pushes and deleting the branch;
  - require 0 approvals: an author cannot approve their own pull request, and the team is too small to wait for a second reviewer;
  - have no bypass list, admins included.
- **Pull requests into `main` merge with a merge commit only.** A squash or rebase merge gives `main` commits that `develop` lacks, and the next `develop` → `main` pull request then repeats old changes or conflicts. `develop` allows all merge methods.
- **The rulesets live in GitHub's settings, not in the repository.** That page is the source of truth; a committed copy would drift unnoticed.

## Consequences
- All code and its git history are public. A secret ever committed must be treated as leaked and rotated.
- Only `develop` should merge into `main`, but rulesets cannot restrict the source branch. That is a team convention; a required check on `github.head_ref` would enforce it.
- A hotfix goes into `develop` first, then `develop` into `main`.
- With 0 approvals, a pull request in a stack can merge every pull request below it without review (see GitHub's stacked pull requests). Raise the approval count once there is a second reviewer.
- An emergency fix that cannot wait for `ci` needs a ruleset edited or disabled first.
- A `feature/...` branch only changes through a pull request: work for it goes on its own branch with a pull request into the feature branch. Issue branches (`<issue>-<slug>`, AGENTS.md) match no ruleset and stay unprotected.
- A `feature/...` branch cannot be deleted, not even after it merges, so GitHub's "delete branch" fails on it. Removing one means editing the ruleset first.
