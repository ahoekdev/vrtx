"use client";

import { useState } from "react";
import type { Lodge, LodgeSlice } from "@/lib/lodges";

export default function LodgeList({ initial }: { initial: LodgeSlice }) {
  // Hand-rolled fetch state; to be replaced by TanStack Query + Orval in #15.
  const [items, setItems] = useState<Lodge[]>(initial.items);
  const [cursor, setCursor] = useState<string | null>(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/lodges?cursor=${cursor}`);
      if (!res.ok) throw new Error(String(res.status));
      const slice: LodgeSlice = await res.json();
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
            {l.name} — {l.createdAt.slice(0, 10)}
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
