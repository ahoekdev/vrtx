import { Suspense } from "react";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/api/get-query-client";
import { getGetLodgesInfiniteQueryOptions } from "@/lib/api/__generated__/lodges/lodges";
import { lodgesPaging } from "@/lib/api/lodges";
import LodgeList from "./lodge-list";
import EmailConfirmationForm from "./email-confirmation-form";

export default function Home() {
  return (
    <main>
      <EmailConfirmationForm />
      <h1>Lodges</h1>
      <Suspense fallback={<p>Loading lodges…</p>}>
        <Lodges />
      </Suspense>
    </main>
  );
}

async function Lodges() {
  const queryClient = getQueryClient();
  await queryClient.infiniteQuery(
    getGetLodgesInfiniteQueryOptions(undefined, { query: lodgesPaging }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <LodgeList />
    </HydrationBoundary>
  );
}
