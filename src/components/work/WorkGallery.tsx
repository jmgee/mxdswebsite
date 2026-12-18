"use client";

import { createElement, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from "react";
import { flushSync } from "react-dom";
import { getMedia, type Media } from "@/lib/media";
import { imageReady, morph, onScreen } from "@/lib/morph";
import {
  SEQUENCE,
  SLIDES,
  TYPE_LABELS,
  YEARS,
  slideIndexFor,
  workSummary,
  type WorkItem,
} from "@/lib/work";
import { Lightbox } from "./Lightbox";
import styles from "./WorkGallery.module.css";

/* -------------------------------------------------------------
   The open preview lives in the URL hash (#work-<slug>, or
   #work-<slug>:2 for a project's second image), so Back closes it,
   links to a project can be shared, and reloading keeps it open.
   ------------------------------------------------------------- */

const HASH_EVENT = "mxds:workhash";
const PUSHED = "pushed";

function slideFromHash(): number | null {
  const match = /^#work-([a-z0-9-]+?)(?::(\d+))?$/.exec(window.location.hash);
  if (!match) return null;
  const index = slideIndexFor(match[1], match[2] ? Number(match[2]) - 1 : 0);
  return index >= 0 ? index : null;
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  window.addEventListener(HASH_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(HASH_EVENT, onChange);
  };
}

function hashFor(index: number) {
  const { project, imageIndex } = SLIDES[index];
  return `#${project.anchor}${imageIndex > 0 ? `:${imageIndex + 1}` : ""}`;
}

function wasPushed() {
  return (window.history.state as { mxdsWork?: string } | null)?.mxdsWork === PUSHED;
}

function writeHash(index: number | null, mode: "push" | "replace") {
  const url =
    index === null
      ? `${window.location.pathname}${window.location.search}`
      : `${window.location.pathname}${window.location.search}${hashFor(index)}`;
  const kept = (window.history.state as { mxdsWork?: string } | null)?.mxdsWork;
  if (mode === "push") window.history.pushState({ mxdsWork: PUSHED }, "", url);
  else window.history.replaceState(index === null ? {} : { mxdsWork: kept }, "", url);
  window.dispatchEvent(new Event(HASH_EVENT));
}

/* -------------------------------------------------------------
   Art direction: how each project's cover is framed.

   mark   logo or emblem: shown whole, with room around it
   photo  squarish picture: fills a square thumbnail, shown whole
          on its own colour in the large preview
   wide   landscape picture: spans two columns, keeps its shape
   page   long website capture: top of the page, full width
   ------------------------------------------------------------- */

type Kind = "mark" | "photo" | "wide" | "page" | "none";

type Cover = {
  kind: Exclude<Kind, "none">;
  media: Media;
  /** File used for the cover (the top-of-page crop for captures). */
  src: string;
  srcSet?: string;
  width?: number;
  height?: number;
};

function coverOf(item: WorkItem): Cover | null {
  const image = item.images[0];
  if (!image) return null;
  const media = getMedia(image.src, image.frame);
  const ratio = media.width && media.height ? media.width / media.height : 1;

  if (media.frame === "page") {
    const poster = media.poster ?? { src: media.src, srcSet: media.srcSet ?? "" };
    return {
      kind: "page",
      media,
      src: poster.src,
      srcSet: poster.srcSet || undefined,
      width: media.width,
      height: media.width ? Math.round((media.width * 10) / 16) : undefined,
    };
  }

  const kind = media.frame === "mark" ? "mark" : ratio >= 1.3 ? "wide" : "photo";
  return { kind, media, src: media.src, srcSet: media.srcSet, width: media.width, height: media.height };
}

const COVERS = new Map(SEQUENCE.map((item) => [item.slug, coverOf(item)]));
const kindOf = (item: WorkItem): Kind => COVERS.get(item.slug)?.kind ?? "none";

/** Display widths, for picking the right file. */
const PREVIEW_SIZES = "(min-width: 1344px) 720px, 54vw";
const THUMB_SIZES = "(min-width: 640px) 31vw, 47vw";
const WIDE_THUMB_SIZES = "(min-width: 640px) 64vw, 100vw";

/** Preview images fetched ahead of time, so hovering through the index feels instant. */
const warmed = new Map<string, HTMLImageElement>();

function warm(cover: Cover | null | undefined) {
  if (!cover) return null;
  let image = warmed.get(cover.src);
  if (!image) {
    image = new Image();
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    if (cover.srcSet) {
      image.sizes = PREVIEW_SIZES;
      image.srcset = cover.srcSet;
    }
    image.src = cover.src;
    warmed.set(cover.src, image);
  }
  return image;
}

/* -------------------------------------------------------------
   Gallery
   ------------------------------------------------------------- */

function Heading({
  level,
  children,
  ...props
}: {
  level: number;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return createElement(`h${Math.min(level, 5)}`, props, children);
}

type View = { current: number; previous: number; key: number };

type OpenHandler = (project: WorkItem, opener: HTMLElement) => void;

type Props = {
  /** Heading level of the gallery title: 1 on its own page, 2 on the homepage. */
  titleLevel?: 1 | 2;
};

export function WorkGallery({ titleLevel = 2 }: Props) {
  const active = useSyncExternalStore(subscribe, slideFromHash, () => null);
  const opener = useRef<HTMLElement | null>(null);
  const lastActive = useRef<number | null>(null);
  const goingBack = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // The highlighted entry follows the pointer and focus at once; the preview
  // follows as soon as that entry's artwork is ready. Only the latest request
  // is ever shown, so fast scanning never queues old previews.
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState<View>({ current: 0, previous: -1, key: 0 });
  const requested = useRef(0);

  const show = (index: number) =>
    setView((prev) =>
      prev.current === index ? prev : { current: index, previous: prev.current, key: prev.key + 1 },
    );

  // While the preview is open, keep the archive on the project being viewed,
  // so closing it returns to the same entry.
  const [syncedActive, setSyncedActive] = useState<number | null>(null);
  if (active !== syncedActive) {
    setSyncedActive(active);
    if (active !== null) {
      const projectIndex = SLIDES[active].projectIndex;
      setSelected(projectIndex);
      show(projectIndex);
    }
  }

  useEffect(() => {
    requested.current = selected;
  }, [selected]);

  const preview = (index: number) => {
    setSelected(index);
    requested.current = index;
    // Below 1024px the large preview isn't shown: nothing to fetch.
    if (previewRef.current?.offsetParent == null) return;

    const image = warm(COVERS.get(SEQUENCE[index].slug));
    for (const delta of [1, -1, 2]) {
      const neighbour = SEQUENCE[index + delta];
      if (neighbour) warm(COVERS.get(neighbour.slug));
    }
    if (!image || (image.complete && image.naturalWidth > 0)) {
      show(index);
      return;
    }
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      if (requested.current === index) show(index);
    };
    image.decode().then(settle, settle);
    window.setTimeout(settle, 180);
  };

  // Return focus when the preview closes: to the control that opened it, or,
  // if the visitor moved on to other projects, to the entry they ended on.
  useEffect(() => {
    goingBack.current = false;
    if (active !== null) {
      lastActive.current = active;
      return;
    }
    const last = lastActive.current;
    if (last === null) return;
    lastActive.current = null;

    const project = SLIDES[last].project;
    const target =
      opener.current?.dataset.project === project.slug
        ? opener.current
        : document.getElementById(project.anchor);
    opener.current = null;
    if (!target) return;

    // Wait a frame: going Back restores the page's scroll position after
    // `popstate`, and this should run after that. The page only moves if
    // the entry is mostly out of view (the visitor moved on to a project
    // elsewhere in the archive), and then only as far as needed.
    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      const rect = target.getBoundingClientRect();
      const navBottom = document.querySelector(".mxds-nav")?.getBoundingClientRect().bottom ?? 0;
      const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, navBottom);
      if (visible < rect.height / 2) {
        target.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const previewImageFor = (project: WorkItem) =>
    SEQUENCE[view.current] === project
      ? previewRef.current?.querySelector("[data-current] img")
      : null;

  const open: OpenHandler = (project, element) => {
    opener.current = element;
    const index = slideIndexFor(project.slug);
    const source = onScreen(element.querySelector("img"), previewImageFor(project));
    morph("open", source, async () => {
      flushSync(() => writeHash(index, "push"));
      await imageReady(document.querySelector<HTMLImageElement>("[data-lightbox-image]"));
    });
  };

  const navigate = (index: number) => writeHash(index, "replace");

  const close = () => {
    if (goingBack.current) return;

    const slide = active === null ? null : SLIDES[active];
    const project = slide?.project;
    const dialogOpen = Boolean(document.querySelector("dialog[open]"));
    const target =
      project && dialogOpen
        ? onScreen(
            opener.current?.dataset.project === project.slug
              ? opener.current.querySelector("img")
              : null,
            previewImageFor(project),
            document.getElementById(project.anchor)?.querySelector("img"),
          )
        : null;

    morph("close", target, () => {
      if (!wasPushed()) {
        flushSync(() => writeHash(null, "replace"));
        return;
      }
      goingBack.current = true;
      return new Promise<void>((resolve) => {
        const done = () => {
          window.clearTimeout(timer);
          window.removeEventListener("popstate", onPop);
          resolve();
        };
        // Give React a moment to render the closed state after `popstate`.
        const onPop = () => window.setTimeout(done, 0);
        const timer = window.setTimeout(done, 500);
        window.addEventListener("popstate", onPop);
        window.history.back();
      });
    });
  };

  // Links to a project anywhere on the page (the hero, the tech stack) open
  // it here instead of jumping. Without JavaScript they still scroll to it.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  });
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href^='#work-']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const slug = /^#work-([a-z0-9-]+)$/.exec(link.getAttribute("href") ?? "")?.[1];
      const project = SEQUENCE.find((item) => item.slug === slug);
      if (!project) return;
      event.preventDefault();
      openRef.current(project, link);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Up and Down move through the index on desktop.
  const handleIndexKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const entries = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-entry]"));
    const at = entries.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    event.preventDefault();
    const next = Math.min(entries.length - 1, Math.max(0, at + (event.key === "ArrowDown" ? 1 : -1)));
    entries[next].focus();
  };

  const summary = workSummary();

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <header className={styles.head}>
        <Heading level={titleLevel} id="work-title" className={styles.title}>
          Client work
        </Heading>
        <p className={styles.lead}>
          {summary.list}, {summary.from} to {summary.to}. Open any project to see it full size.
        </p>
      </header>

      <div className={styles.archive}>
        <div className={styles.index} onKeyDown={handleIndexKeyDown}>
          {YEARS.map(({ year, items }) => (
            <section key={year} className={styles.year} aria-labelledby={`work-year-${year}`}>
              <Heading level={titleLevel + 1} id={`work-year-${year}`} className={styles.yearHead}>
                <span>{year}</span>
                <span className={styles.yearCount}>
                  <span className="mxds-srOnly">, </span>
                  {items.length} {items.length === 1 ? "project" : "projects"}
                </span>
              </Heading>
              <ul className={styles.list}>
                {items.map((item) => {
                  const index = SEQUENCE.indexOf(item);
                  return (
                    <Entry
                      key={item.slug}
                      item={item}
                      selected={index === selected}
                      onPreview={() => preview(index)}
                      onOpen={open}
                    />
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <Preview
          previewRef={previewRef}
          view={view}
          onOpen={(project) => {
            const entry = document.getElementById(project.anchor);
            if (entry) open(project, entry);
          }}
        />
      </div>

      <Lightbox index={active} onNavigate={navigate} onRequestClose={close} />
    </section>
  );
}

/* -------------------------------------------------------------
   Index entry: a name on desktop, an image-led tile below 1024px
   ------------------------------------------------------------- */

function Entry({
  item,
  selected,
  onPreview,
  onOpen,
}: {
  item: WorkItem;
  selected: boolean;
  onPreview: () => void;
  onOpen: OpenHandler;
}) {
  const cover = COVERS.get(item.slug);
  const kind = kindOf(item);
  const thumbStyle: CSSProperties = {};
  if (cover?.media.color) thumbStyle.backgroundColor = cover.media.color;
  if (kind === "wide" && cover?.width && cover.height) {
    thumbStyle.aspectRatio = `${cover.width} / ${cover.height}`;
  }

  return (
    <li className={styles.item} data-kind={kind}>
      <button
        id={item.anchor}
        type="button"
        data-entry=""
        data-project={item.slug}
        className={styles.entry}
        data-selected={selected || undefined}
        aria-haspopup="dialog"
        onPointerEnter={onPreview}
        onFocus={onPreview}
        onClick={(event) => onOpen(item, event.currentTarget)}
      >
        <span className={styles.thumb} data-kind={kind} style={thumbStyle}>
          {cover ? (
            <img
              src={cover.src}
              srcSet={cover.srcSet}
              sizes={kind === "wide" || kind === "page" ? WIDE_THUMB_SIZES : THUMB_SIZES}
              width={cover.width}
              height={cover.height}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className={styles.placeholder} aria-hidden="true">
              {item.name}
            </span>
          )}
        </span>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.type}>{TYPE_LABELS[item.type].one}</span>
      </button>
    </li>
  );
}

/* -------------------------------------------------------------
   Desktop preview: the selected project's artwork and caption,
   changing together. A visual companion to the index (which holds
   the same names and actions), so screen readers skip it.
   ------------------------------------------------------------- */

function Preview({
  previewRef,
  view,
  onOpen,
}: {
  previewRef: RefObject<HTMLDivElement | null>;
  view: View;
  onOpen: (project: WorkItem) => void;
}) {
  const current = SEQUENCE[view.current];
  const previous = view.previous >= 0 ? SEQUENCE[view.previous] : null;
  const first = view.key === 0;

  return (
    <div ref={previewRef} className={styles.preview} aria-hidden="true">
      <div className={styles.stage} onClick={() => onOpen(current)}>
        {previous && previous !== current && (
          <Art key={view.key - 1} item={previous} state="out" />
        )}
        <Art key={view.key} item={current} state={first ? "idle" : "in"} current lazy={first} />
      </div>

      <div
        key={view.key}
        className={styles.caption}
        data-state={first ? undefined : "in"}
        onClick={() => onOpen(current)}
      >
        <p className={styles.capMeta}>
          {TYPE_LABELS[current.type].one}, {current.year}
        </p>
        <p className={styles.capName}>{current.name}</p>
        <p className={styles.capText}>{current.summary}</p>
        <span className={styles.capOpen}>Open project</span>
      </div>
    </div>
  );
}

function Art({
  item,
  state,
  current = false,
  lazy = false,
}: {
  item: WorkItem;
  state: "idle" | "in" | "out";
  current?: boolean;
  lazy?: boolean;
}) {
  const cover = COVERS.get(item.slug);
  return (
    <div
      className={styles.art}
      data-kind={kindOf(item)}
      data-state={state}
      data-current={current || undefined}
      style={cover?.media.color ? { backgroundColor: cover.media.color } : undefined}
    >
      {cover ? (
        <img
          src={cover.src}
          srcSet={cover.srcSet}
          sizes={PREVIEW_SIZES}
          width={cover.width}
          height={cover.height}
          alt=""
          loading={lazy ? "lazy" : "eager"}
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className={styles.artName}>{item.name}</span>
      )}
    </div>
  );
}
