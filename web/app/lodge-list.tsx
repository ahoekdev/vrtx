"use client";

import { useState } from "react";
import type { LodgeDto, LodgeSlice } from "@/lib/api/__generated__/api.schemas";
import { getLodges } from "@/lib/api/__generated__/lodges/lodges";

export default function LodgeList({ initial }: { initial: LodgeSlice }) {
  // Hand-rolled fetch state; TanStack Query replaces it in its own issue.
  const [items, setItems] = useState<LodgeDto[]>(initial.items);
  const [cursor, setCursor] = useState<string | null>(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      const slice = await getLodges({ cursor: cursor ?? undefined });
      setItems((prev) => [...prev, ...slice.items]);
      setCursor(slice.nextCursor);
    } catch {
      setError("Could not load more lodges.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ul>
        {items.map((l) => (
          <li key={l.id}>
            {l.name}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
      {cursor !== null && (
        <button onClick={loadMore} disabled={loading}>
          Load more
        </button>
      )}
    </>
  );
}
