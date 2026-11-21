"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type SidebarGroup = {
  title: string;
  links: { label: string; href: string }[];
};

export function GuideSidebar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname();
  return (
    <nav className="guide-sidebar" aria-label="User guide contents">
      <Link
        href="/elara-os/user-guide"
        className={pathname === "/elara-os/user-guide" ? "guide-home active" : "guide-home"}
      >
        Guide home
      </Link>
      {groups.map((group) => (
        <div key={group.title} className="guide-group">
          <span className="guide-group-title">{group.title}</span>
          {group.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "active" : undefined}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
