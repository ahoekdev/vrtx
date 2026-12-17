import Link from "next/link";
import { Suspense } from "react";

import { getMapIdentityApiAuthConfirmEmailUrl } from "@/lib/api/__generated__/auth/auth";

export default function ConfirmPage({ searchParams }: PageProps<"/confirm">) {
  return (
    <main>
      <h1>Email confirmation</h1>
      <Suspense fallback={<p>Confirming…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Result({
  searchParams,
}: Pick<PageProps<"/confirm">, "searchParams">) {
  const { userId, code, changedEmail } = await searchParams;
  // Only the URL comes from the generated client: Identity answers 200 with plain text, which its JSON parsing would reject.
  const confirmed =
    typeof userId === "string" &&
    typeof code === "string" &&
    (
      await fetch(
        getMapIdentityApiAuthConfirmEmailUrl({
          userId,
          code,
          // Set when the link confirms an address change (POST /auth/manage/info).
          changedEmail:
            typeof changedEmail === "string" ? changedEmail : undefined,
        }),
      )
    ).ok;

  return confirmed ? (
    <>
      <p role="status">Your email address is confirmed.</p>
      <Link href="/login">Log in</Link>
    </>
  ) : (
    <>
      <p role="alert">This confirmation link is invalid or has expired.</p>
      <Link href="/">Back to the homepage</Link>
    </>
  );
}
