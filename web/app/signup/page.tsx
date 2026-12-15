import { Suspense } from "react";
import Link from "next/link";
import LoggedOutOnly from "@/components/logged-out-only";
import SignupForm from "./signup-form";

export default function SignupPage() {
  return (
    <main>
      {/* No fallback: a logged-in user would see the page flash before the redirect. */}
      <Suspense fallback={null}>
        <LoggedOutOnly>
          <h1>Sign up</h1>
          <SignupForm />
          <p>
            Already have an account? <Link href="/login">Log in</Link>
          </p>
        </LoggedOutOnly>
      </Suspense>
    </main>
  );
}
