import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/api/auth";

interface LoggedOutOnlyProps {
  children: React.ReactNode;
}

// Pages for visitors only (login, signup): a logged-in user goes to the homepage.
export default function LoggedOutOnly({ children }: LoggedOutOnlyProps) {
  return (
    // Reading the cookie is dynamic, so it needs Suspense (ADR 0010). No fallback: a logged-in user would see the page
    // flash before the redirect.
    <Suspense fallback={null}>
      <RedirectIfLoggedIn>{children}</RedirectIfLoggedIn>
    </Suspense>
  );
}

async function RedirectIfLoggedIn({ children }: LoggedOutOnlyProps) {
  if (await isLoggedIn()) {
    redirect("/");
  }
  return children;
}
