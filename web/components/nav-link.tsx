"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./nav-link.module.css";

interface NavLinkProps {
  href: Route;
  children: React.ReactNode;
}

// shortcut: exact match only, so /lodges/1 would not highlight /lodges; match prefixes once a nested route needs it.
export default function NavLink({ href, children }: NavLinkProps) {
  const current = usePathname() === href;
  return (
    <Link
      href={href}
      className={styles.link}
      aria-current={current ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
