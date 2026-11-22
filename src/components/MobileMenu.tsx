"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Hamburger button and drop-down panel for the main links, shown where the inline links are hidden. */
export function MobileMenu({ links, status, statusHref, label }: { links: string[][]; status: string; statusHref: string; label: { open: string; close: string; nav: string } }) {
  const pathname = usePathname();
  /* The page the menu was opened on; navigating to another page closes it. */
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpenOn(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="mobile-menu" ref={root}>
      <button
        type="button"
        className={`menu-button${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        aria-label={open ? label.close : label.open}
        onClick={() => setOpenOn(open ? null : pathname)}
      >
        <span />
        <span />
        <span />
      </button>
      {open ? (
        <nav id="mobile-menu-panel" className="menu-panel" aria-label={label.nav} onClick={() => setOpenOn(null)}>
          {links.map(([text, href]) => (
            <Link key={href} href={href}>
              {text}
            </Link>
          ))}
          <Link className="menu-status" href={statusHref}>
            <span className="status-dot" />
            {status}
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
