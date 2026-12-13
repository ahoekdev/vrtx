import { Suspense } from "react";
import Link from "next/link";
import { getMapIdentityApiAuthConfirmEmailUrl } from "@/lib/api/__generated__/auth/auth";

export default function ConfirmPage({ searchParams }: PageProps<"/confirm">) {
  return (
    <main>
      <h1>Confirm your email address</h1>
      <Suspense fallback={<p>Confirming…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
      <Link href="/">Back to the homepage</Link>
    </main>
  );
}

async function Result({
  searchParams,
}: Pick<PageProps<"/confirm">, "searchParams">) {
  const { userId, code } = await searchParams;
  // Only the URL comes from the generated client: Identity answers 200 with plain text, which its JSON parsing would reject.
  const confirmed =
    typeof userId === "string" &&
    typeof code === "string" &&
    (await fetch(getMapIdentityApiAuthConfirmEmailUrl({ userId, code }))).ok;

  return confirmed ? (
    <p role="status">Your email address is confirmed.</p>
  ) : (
    <p role="alert">This confirmation link is invalid or has expired.</p>
  );
}
