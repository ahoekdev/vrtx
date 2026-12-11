import type { LodgeSlice } from "@/lib/lodges";
import LodgeList from "./lodge-list";

// Railway's private network is unreachable at build time, so render per request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const res = await fetch(`${process.env.API_URL}/lodges`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET /lodges failed: ${res.status}`);
  const slice: LodgeSlice = await res.json();

  return (
    <main>
      <h1>Lodges</h1>
      <LodgeList initial={slice} />
    </main>
  );
}
