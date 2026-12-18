import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found | M Developments",
};

const ROUTES = [
  { href: "/#work", label: "Client work", text: "FiveM servers, websites and Discord bots" },
  { href: "/pricing", label: "Pricing", text: "Plans and starting prices" },
  { href: "/contact", label: "Contact", text: "Start a project" },
];

export default function NotFound() {
  return (
    <div className={`mxds-container ${styles.page}`}>
      <p className={`mxds-wordmark ${styles.code}`} aria-hidden="true">
        404
      </p>
      <h1 className="mxds-pageTitle">Page not found</h1>
      <p className="mxds-pageLead">
        This link doesn&apos;t lead anywhere on the site. Try one of these instead.
      </p>

      <ul className={styles.routes}>
        {ROUTES.map((route) => (
          <li key={route.href}>
            <Link href={route.href} className={styles.route}>
              <span className={styles.label}>{route.label}</span>
              <span className={styles.text}>{route.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
