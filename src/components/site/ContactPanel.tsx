"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { getMedia } from "@/lib/media";
import styles from "./ContactPanel.module.css";

const EMAIL = SITE.email;
const AT = EMAIL.indexOf("@");
const EMAIL_NAME = EMAIL.slice(0, AT);
const EMAIL_DOMAIN = EMAIL.slice(AT);

const MAILTO_URL = `mailto:${EMAIL}?subject=${encodeURIComponent(
  "Project inquiry",
)}&body=${encodeURIComponent("Hi,\n\nI'd like to discuss a project.\n\nProject details:\n")}`;

const portrait = getMedia(SITE.portraitUrl, "photo");

type Props = {
  /** 1 when the panel is the page's main content (/contact), 2 on the homepage. */
  titleLevel?: 1 | 2;
  /** Hide the link to the pricing page (on the pricing page itself). */
  showRates?: boolean;
};

export function ContactPanel({ titleLevel = 2, showRates = true }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const Title = titleLevel === 1 ? "h1" : "h2";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  return (
    <section id="contact" className={styles.panel} aria-labelledby="contact-title">
      <div className={styles.head}>
        <img
          src={portrait.src}
          srcSet={portrait.srcSet}
          sizes="72px"
          width={72}
          height={72}
          alt="Portrait of mxds"
          className={styles.portrait}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <p className={styles.status}>Available for new projects</p>
      </div>

      <Title id="contact-title" className={styles.title}>
        Start a project
      </Title>

      <p className={styles.text}>
        Have a FiveM server, website or Discord bot in mind? Send me an email with what you
        need and I&apos;ll get back to you with a quote.
      </p>

      <a href={MAILTO_URL} className={styles.email}>
        {/* If the address has to wrap, it breaks before the @. */}
        {EMAIL_NAME}
        <wbr />
        {EMAIL_DOMAIN}
      </a>

      <div className={styles.actions}>
        <a href={MAILTO_URL} className={`mxds-btn ${styles.btnInk}`}>
          <MailIcon />
          Send email
        </a>
        <button type="button" className={`mxds-btn ${styles.btnOutline}`} onClick={copyEmail}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy email"}
        </button>
        <span className="mxds-srOnly" aria-live="polite">
          {copied ? "Email address copied to clipboard" : ""}
        </span>
      </div>

      <dl className={styles.details}>
        <div>
          <dt>Response time</dt>
          <dd>Usually within 24–48 hours</dd>
        </div>
        <div>
          <dt>Services</dt>
          <dd>FiveM servers, websites, Discord bots</dd>
        </div>
        {showRates && (
          <div>
            <dt>Rates</dt>
            <dd>
              <Link href="/pricing" className={styles.detailLink}>
                Plans and starting prices
              </Link>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path
        d="m4.5 7 7.5 6 7.5-6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8" y="8" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 7 10.5 16.5 4 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
