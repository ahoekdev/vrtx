import { Suspense } from "react";
import Link from "next/link";
import LoggedOutOnly from "@/components/logged-out-only";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main>
      {/* No fallback: a logged-in user would see the page flash before the redirect. */}
      <Suspense fallback={null}>
        <LoggedOutOnly>
          <h1>Log in</h1>
          <LoginForm />
          <p>
            No account yet? <Link href="/signup">Sign up</Link>
          </p>
        </LoggedOutOnly>
      </Suspense>
    </main>
  );
}
