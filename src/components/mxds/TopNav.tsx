"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/#work", match: "/projects", label: "Work" },
  { href: "/pricing", match: "/pricing", label: "Pricing" },
] as const;

export default function TopNav() {
  const pathname = usePathname() ?? "/";
  const isActive = (match: string) => pathname === match || pathname.startsWith(`${match}/`);
  const onContact = isActive("/contact");

  return (
    <header className="mxds-nav">
      <div className="mxds-container mxds-navInner">
        <Link href="/" aria-label="MXDS, home" className="mxds-brand">
          <span className="mxds-wordmark" aria-hidden="true">
            MXDS
          </span>
        </Link>

        <nav className="mxds-navLinks" aria-label="Primary">
          {NAV_ITEMS.map(({ href, match, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(match) ? "page" : undefined}
              className="mxds-navLink"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/contact"
            aria-current={onContact ? "page" : undefined}
            className="mxds-btn mxds-btnPrimary mxds-navCta"
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
