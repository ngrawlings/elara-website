"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Overview", href: "/architecture", exact: true },
  { label: "Execution", href: "/architecture/execution" },
  { label: "Instruction set", href: "/architecture/instruction-set" },
  { label: "Memory", href: "/architecture/memory" },
  { label: "Messaging", href: "/architecture/messaging" },
  { label: "Security", href: "/architecture/security" },
  { label: "Language", href: "/architecture/language" },
  { label: "Silicon", href: "/architecture/silicon" },
  { label: "Verification", href: "/architecture/verification" },
];

export function ArchSubNav() {
  const pathname = usePathname();
  return (
    <nav className="os-subnav" aria-label="Architecture sections">
      <span className="os-subnav-title">ARCHITECTURE</span>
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
