import Link from "next/link";

const links = [
  ["Architecture", "/#architecture"],
  ["Elara OS", "/elara-os"],
  ["Security", "/#security"],
  ["Roadmap", "/#roadmap"],
];

export function Navigation() {
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" href="/#home" aria-label="Elara home">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-orbit" />
          </span>
          <span>ELARA</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>

        <Link className="nav-status" href="/#roadmap">
          <span className="status-dot" />
          In development
        </Link>
      </div>
    </header>
  );
}
