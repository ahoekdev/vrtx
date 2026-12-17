import Link from "next/link";

import LoggedOutOnly from "@/components/logged-out-only";

import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main>
      <LoggedOutOnly>
        <h1>Log in</h1>
        <LoginForm />
        <p>
          No account yet? <Link href="/signup">Sign up</Link>
        </p>
      </LoggedOutOnly>
    </main>
  );
}
