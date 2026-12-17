"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

import styles from "./nav-link.module.css";

// A plain Route, not Link's URL object: the pathname comparison needs a string.
interface NavLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  href: Route;
}

// shortcut: exact match only, so /lodges/1 would not highlight /lodges; match prefixes once a nested route needs it.
export default function NavLink({ href, className, ...props }: NavLinkProps) {
  const current = usePathname() === href;
  return (
    <Link
      {...props}
      href={href}
      className={className ? `${styles.link} ${className}` : styles.link}
      aria-current={current ? "page" : undefined}
    />
  );
}
