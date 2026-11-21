"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Overview", href: "/elara-os", exact: true },
  { label: "Features", href: "/elara-os/features" },
  { label: "Apps", href: "/elara-os/apps" },
  { label: "User guide", href: "/elara-os/user-guide" },
  { label: "Command line", href: "/elara-os/commands" },
  { label: "Platform", href: "/elara-os/platform" },
];

export function OsSubNav() {
  const pathname = usePathname();
  return (
    <nav className="os-subnav" aria-label="Elara OS sections">
      <span className="os-subnav-title">ELARA OS</span>
      {items.map(({ label, href, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
