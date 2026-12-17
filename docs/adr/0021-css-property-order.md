# 21. CSS property order

## Status
Accepted

## Context
stylelint (ADR 11) checks CSS for mistakes but not for the order of declarations, so each rule lists its properties in whatever order they were written. That makes rules harder to scan and compare.

## Decision
- stylelint enforces one property order with `stylelint-config-recess-order` (built on `stylelint-order`), in `web/stylelint.config.mjs` between `stylelint-config-standard` and `stylelint-config-css-modules`. It groups properties from the outside in: position, display and box model, typography, then appearance.
- The pre-commit hook runs stylelint with `--fix` and re-stages the result, as it does for Prettier, so out-of-order properties are sorted on commit. CI (`just web-stylelint`) still fails on them, in case the hook was skipped.

Alternatives:
- `stylelint-config-clean-order`: also maintained, but less widely used.
- `stylelint-config-idiomatic-order`: has not been updated since 2023 and depends on an older `stylelint-order`.
- Alphabetical order: easy to follow without a tool, but it separates properties that belong together, such as `display` and `flex-direction`.

## Consequences
- A rule's properties can move when it is committed; the hook re-stages the change.
