import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer section-shell">
      <div>
        <span className="footer-brand">ELARA</span>
        <p>Computing, rebuilt from the silicon upward.</p>
      </div>
      <div className="footer-links">
        <Link href="/#architecture">Architecture</Link>
        <Link href="/elara-os">Elara OS</Link>
        <Link href="/elara-os/apps">Apps</Link>
        <Link href="/elara-os/user-guide">User guide</Link>
        <Link href="/#roadmap">Development</Link>
      </div>
      <span className="footer-note">Genesis · In development</span>
    </footer>
  );
}
