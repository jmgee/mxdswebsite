import type { CSSProperties, ReactNode } from "react";
import type { StackIconName } from "@/content/stack";

/* Simplified, single-colour marks drawn on a 32px grid. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const label: CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  fontSize: 11.5,
  letterSpacing: "-0.02em",
};

const shield = "M5.5 3.5h21l-1.9 21.3L16 28.5l-8.6-3.7L5.5 3.5Z";

const database = (
  <>
    <ellipse cx="16" cy="8" rx="10" ry="3.5" {...stroke} />
    <path d="M6 8v16c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5V8" {...stroke} />
    <path d="M6 16c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5" {...stroke} />
  </>
);

const ICONS: Record<StackIconName, ReactNode> = {
  html: (
    <>
      <path d={shield} {...stroke} />
      <path d="M21.2 9H11l.6 6.6h9l-.7 7L16 24l-4-1.3-.3-3" {...stroke} />
    </>
  ),
  css: (
    <>
      <path d={shield} {...stroke} />
      <path d="M10.8 9h10.4l-.6 6.6H12m8.6 0-.7 7L16 24l-4-1.3-.3-3" {...stroke} />
    </>
  ),
  javascript: (
    <>
      <rect x="3.5" y="3.5" width="25" height="25" rx="2.5" {...stroke} />
      <text x="26" y="25.5" textAnchor="end" fill="currentColor" style={label}>
        JS
      </text>
    </>
  ),
  typescript: (
    <>
      <rect x="3.5" y="3.5" width="25" height="25" rx="2.5" {...stroke} />
      <text x="26" y="25.5" textAnchor="end" fill="currentColor" style={label}>
        TS
      </text>
    </>
  ),
  react: (
    <>
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
      <ellipse cx="16" cy="16" rx="12.5" ry="4.8" {...stroke} strokeWidth={1.5} />
      <ellipse
        cx="16"
        cy="16"
        rx="12.5"
        ry="4.8"
        {...stroke}
        strokeWidth={1.5}
        transform="rotate(60 16 16)"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="12.5"
        ry="4.8"
        {...stroke}
        strokeWidth={1.5}
        transform="rotate(120 16 16)"
      />
    </>
  ),
  nextjs: (
    <>
      <circle cx="16" cy="16" r="12.5" {...stroke} />
      <path d="M12 21.5v-11l9.6 12.8M20.2 10.5v7.6" {...stroke} />
    </>
  ),
  lua: (
    <>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M14 9a9 9 0 1 0 0 18 9 9 0 1 0 0-18Zm3.6 2.8a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 1 0 0-5.2Z"
      />
      <circle cx="26" cy="6" r="2.6" fill="currentColor" />
    </>
  ),
  fivem: (
    <>
      <rect x="5" y="5.5" width="22" height="9" rx="2" {...stroke} />
      <rect x="5" y="17.5" width="22" height="9" rx="2" {...stroke} />
      <circle cx="9.5" cy="10" r="1.2" fill="currentColor" />
      <circle cx="9.5" cy="22" r="1.2" fill="currentColor" />
      <path d="M14 10h8M14 22h8" {...stroke} />
    </>
  ),
  mysql: database,
  database,
  esx: (
    <>
      <path d="M16 5 4 11l12 6 12-6-12-6Z" {...stroke} />
      <path d="m4 16 12 6 12-6M4 21l12 6 12-6" {...stroke} />
    </>
  ),
  discord: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M7 9.5Q11 7.2 14.2 7l.8 1.5q1-.1 2 0l.8-1.5Q21 7.2 25 9.5q3.4 5.3 3 11.5-2.4 2-5.4 3l-1.4-2.2q1.2-.5 2.2-1.2l-.5-.4q-6.9 3-13.8 0l-.5.4q1 .7 2.2 1.2L9.4 24q-3-1-5.4-3-.4-6.2 3-11.5Zm5.3 4.6a1.9 2.1 0 1 0 0 4.2 1.9 2.1 0 1 0 0-4.2Zm7.4 0a1.9 2.1 0 1 0 0 4.2 1.9 2.1 0 1 0 0-4.2Z"
    />
  ),
  api: (
    <path d="M11 4v6m10-6v6M8 10h16v4.5a8 8 0 0 1-16 0V10Zm8 12.5V28" {...stroke} />
  ),
};

export function StackIcon({ name, className }: { name: StackIconName; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" className={className} aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
