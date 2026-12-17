import { Suspense } from "react";

import { isLoggedIn } from "@/lib/api/auth";

import LogoutButton from "./logout-button";
import NavLink from "./nav-link";
import styles from "./site-nav.module.css";

export default function SiteNav() {
  return (
    <nav className={styles.nav}>
      <NavLink href="/">Home</NavLink>
      {/* Nothing until the API answers: a guess would flash the wrong links for half the visitors. */}
      <Suspense fallback={null}>
        <AccountLinks />
      </Suspense>
    </nav>
  );
}

async function AccountLinks() {
  if (await isLoggedIn()) {
    return <LogoutButton />;
  }
  return (
    <>
      <NavLink href="/login">Log in</NavLink>
      <NavLink href="/signup">Sign up</NavLink>
    </>
  );
}
