import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { WorkGallery } from "@/components/work/WorkGallery";
import { TechStack } from "@/components/site/TechStack";
import { ContactPanel } from "@/components/site/ContactPanel";
import { getMedia } from "@/lib/media";
import { FEATURED } from "@/lib/work";
import styles from "./home.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const featured = FEATURED[0];
const featuredImage = featured?.images[0];
const featuredMedia = featuredImage ? getMedia(featuredImage.src, featuredImage.frame) : null;

const LETTERS = ["M", "X", "D", "S"];

/* Arrival: the wordmark rises letter by letter while the featured photo is
   uncovered. The heading, text and navigation never wait on it. */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Home() {
  return (
    <div className="mxds-container">
      <section className={styles.hero} aria-labelledby="hero-title">
        <p className={`mxds-wordmark ${styles.wordmark}`} aria-hidden="true">
          {LETTERS.map((letter, i) => (
            <span key={letter} className={styles.letter} style={order(i)}>
              {letter}
            </span>
          ))}
        </p>

        <h1 id="hero-title" className={styles.title}>
          <span>I build FiveM servers,</span> <span>websites and Discord bots.</span>
        </h1>

        {featured && featuredMedia && (
          <a href={`#${featured.anchor}`} data-project={featured.slug} className={styles.feature}>
            <span
              className={styles.featureMedia}
              style={featuredMedia.color ? { backgroundColor: featuredMedia.color } : undefined}
            >
              <img
                src={featuredMedia.src}
                srcSet={featuredMedia.srcSet}
                sizes="(min-width: 1024px) 32vw, (min-width: 720px) 48vw, 100vw"
                width={featuredMedia.width}
                height={featuredMedia.height}
                alt=""
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </span>
            <span className={styles.featureCaption}>
              <span className={styles.featureName}>{featured.name}</span>
              <span className={styles.featureMeta}>{featured.summary}</span>
            </span>
          </a>
        )}

        <div className={styles.aside}>
          <p className={styles.lead}>
            I&apos;m mxds, a Filipino developer studying Computer Science, majoring in Software
            Engineering. I focus on clean architecture, reliable integrations and performance.
          </p>
          <div className={styles.actions}>
            <a href="#work" className="mxds-btn mxds-btnPrimary">
              See the work
            </a>
            <a href="#contact" className="mxds-btn mxds-btnGhost">
              Start a project
            </a>
          </div>
        </div>
      </section>

      <WorkGallery />

      <TechStack />

      <div className={styles.contact}>
        <ContactPanel />
      </div>
    </div>
  );
}
