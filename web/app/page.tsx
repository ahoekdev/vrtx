import { getLodges } from "@/lib/api/__generated__/lodges/lodges";
import LodgeList from "./lodge-list";

// Railway's private network is unreachable at build time, so render per request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const slice = await getLodges();

  return (
    <main>
      <h1>Lodges</h1>
      <LodgeList initial={slice} />
    </main>
  );
}
