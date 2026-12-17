import Link from "next/link";

import LoggedOutOnly from "@/components/logged-out-only";

import SignupForm from "./signup-form";

export default function SignupPage() {
  return (
    <main>
      <LoggedOutOnly>
        <h1>Sign up</h1>
        <SignupForm />
        <p>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </LoggedOutOnly>
    </main>
  );
}
