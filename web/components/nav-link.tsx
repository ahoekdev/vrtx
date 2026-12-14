"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// shortcut: exact match only, so /lodges/1 would not highlight /lodges; match prefixes once a nested route needs it.
export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const current = usePathname() === href;
  return (
    <Link href={href} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
