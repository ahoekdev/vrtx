# 3. Cursor-slice pagination

## Status
Accepted

## Context
Lists will be shown with infinite scroll. Offset pagination shifts when rows are inserted or removed, and total counts are costly.

## Decision
List endpoints return `{ items, nextCursor }`. The cursor is the id of the last item. The API fetches `limit + 1` rows to know whether another page exists. There is no total count.

## Consequences
- Stable infinite scroll under concurrent writes.
- Depends on time-ordered ids (ADR 2).
- No jump-to-page and no "page X of N" in the UI.
