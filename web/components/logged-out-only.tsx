import { redirect } from "next/navigation";
import { Suspense } from "react";

import { isLoggedIn } from "@/lib/api/auth";

interface LoggedOutOnlyProps {
  children: React.ReactNode;
}

export default function LoggedOutOnly({ children }: LoggedOutOnlyProps) {
  return (
    // Cookies make it dynamic, so it needs Suspense (ADR 0010); no fallback, or the form flashes before the redirect.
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
