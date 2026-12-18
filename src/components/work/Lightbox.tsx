"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import Link from "next/link";
import { getMedia } from "@/lib/media";
import { SEQUENCE, SLIDES, TYPE_LABELS, slideIndexFor } from "@/lib/work";
import { CloseIcon, ExternalIcon, NextIcon, PrevIcon, ZoomInIcon, ZoomOutIcon } from "./icons";
import styles from "./Lightbox.module.css";

type Backdrop = "dark" | "light" | "grid";

const BACKDROPS: { value: Backdrop; label: string }[] = [
  { value: "dark", label: "Dark background" },
  { value: "light", label: "Light background" },
  { value: "grid", label: "Transparency grid" },
];

/** Width the stage image is drawn at, for picking the right file. */
const STAGE_SIZES = "(min-width: 960px) calc(100vw - 440px), 100vw";

const PAN: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type Point = { x: number; y: number };

/** State that belongs to one slide; it resets when the slide changes. */
type ZoomState = { index: number; on: boolean; point?: Point };
type LoadState = {
  index: number;
  status: "loading" | "ready" | "error";
  fitWidth: number;
  naturalWidth: number;
};

type Props = {
  /** Index into SLIDES, or null when closed. */
  index: number | null;
  onNavigate: (index: number) => void;
  onRequestClose: () => void;
};

export function Lightbox({ index, onNavigate, onRequestClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointer = useRef<{
    id: number;
    type: string;
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  const [backdrop, setBackdrop] = useState<Backdrop>("dark");
  const [announcement, setAnnouncement] = useState("");
  const [zoom, setZoom] = useState<ZoomState>({ index: -1, on: false });
  const [load, setLoad] = useState<LoadState>({
    index: -1,
    status: "loading",
    fitWidth: 0,
    naturalWidth: 0,
  });

  const slide = index === null ? null : SLIDES[index];
  const project = slide?.project ?? null;
  const image = slide && slide.imageIndex >= 0 ? slide.project.images[slide.imageIndex] : null;
  const media = image ? getMedia(image.src, image.frame) : null;

  // Clear the last announcement on close, so the next visit starts silent.
  if (index === null && announcement) setAnnouncement("");

  const zoomed = index !== null && zoom.index === index && zoom.on;
  const current: LoadState =
    load.index === index ? load : { index: index ?? -1, status: "loading", fitWidth: 0, naturalWidth: 0 };

  // Full size is the largest web copy, or the original if it hasn't been processed.
  const zoomWidth = media?.fullWidth ?? Math.min(current.naturalWidth, 3200);
  const canZoom =
    current.status === "ready" && current.fitWidth > 0 && zoomWidth > current.fitWidth * 1.15;
  const isPage = media?.frame === "page";

  /* -----------------------------------------------------------
     Effects
     ----------------------------------------------------------- */

  // A layout effect, so the dialog is open in the same frame as the update
  // that opens it (the gallery's morph captures that frame).
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    else if (index === null && dialog.open) dialog.close();
  }, [index]);

  // If the focused control went away with the previous slide, keep focus in the dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (index !== null && dialog?.open && !dialog.contains(document.activeElement)) {
      dialog.focus();
    }
  }, [index]);

  // Fetch the neighbouring images so stepping through feels instant.
  useEffect(() => {
    if (index === null) return;
    for (const delta of [1, -1]) {
      const next = SLIDES[(index + delta + SLIDES.length) % SLIDES.length];
      const nextImage = next.project.images[next.imageIndex];
      if (!nextImage) continue;
      const nextMedia = getMedia(nextImage.src, nextImage.frame);
      const preload = new Image();
      preload.decoding = "async";
      preload.referrerPolicy = "no-referrer";
      if (nextMedia.srcSet) {
        preload.sizes = STAGE_SIZES;
        preload.srcset = nextMedia.srcSet;
      }
      preload.src = nextMedia.src;
    }
  }, [index]);

  // Keep the fitted size current so we know whether zooming adds detail.
  useEffect(() => {
    const img = imageRef.current;
    if (index === null || !img || zoomed) return;
    const observer = new ResizeObserver(() => {
      const width = img.getBoundingClientRect().width;
      setLoad((prev) => (prev.index === index ? { ...prev, fitWidth: width } : prev));
    });
    observer.observe(img);
    return () => observer.disconnect();
  }, [index, zoomed]);

  // When zooming in, keep the point that was clicked in view.
  const zoomPoint = zoom.point;
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const img = imageRef.current;
    if (!zoomed || !stage || !img) return;
    const point = zoomPoint ?? { x: 0.5, y: isPage ? 0 : 0.5 };
    stage.scrollLeft = img.offsetLeft + point.x * img.offsetWidth - stage.clientWidth / 2;
    stage.scrollTop = img.offsetTop + point.y * img.offsetHeight - stage.clientHeight / 2;
  }, [zoomed, zoomPoint, isPage]);

  /* -----------------------------------------------------------
     Actions
     ----------------------------------------------------------- */

  const goTo = (target: number) => {
    const next = SLIDES[target];
    const images = next.project.images.length;
    setAnnouncement(
      `${next.project.name}, project ${next.projectIndex + 1} of ${SEQUENCE.length}` +
        (images > 1 ? `, image ${next.imageIndex + 1} of ${images}` : ""),
    );
    onNavigate(target);
  };

  const step = (delta: number) => {
    if (index === null) return;
    goTo((index + delta + SLIDES.length) % SLIDES.length);
  };

  const setZoomed = (on: boolean, point?: Point) => {
    if (index !== null) setZoom({ index, on, point });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (zoomed) setZoomed(false);
      else onRequestClose();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const stage = stageRef.current;
    const pan = PAN[event.key];
    const scrollable = stage && stage.scrollHeight > stage.clientHeight + 1;

    if (zoomed && pan && stage) {
      event.preventDefault();
      stage.scrollBy({ left: pan[0] * 160, top: pan[1] * 160 });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (pan && scrollable && stage) {
      event.preventDefault();
      stage.scrollBy({ top: pan[1] * 160 });
    }
  };

  const handleImageClick = (event: MouseEvent<HTMLImageElement>) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (zoomed) {
      setZoomed(false);
      return;
    }
    if (!canZoom) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setZoomed(true, {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    });
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage || (event.pointerType === "mouse" && event.button !== 0)) return;
    suppressClick.current = false;
    pointer.current = {
      id: event.pointerId,
      type: event.pointerType,
      x: event.clientX,
      y: event.clientY,
      left: stage.scrollLeft,
      top: stage.scrollTop,
      moved: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    const stage = stageRef.current;
    if (!p || !stage || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) > 5) {
      p.moved = true;
      if (zoomed && p.type === "mouse") stage.setPointerCapture(event.pointerId);
    }
    // Drag to pan a zoomed image with the mouse (touch scrolls natively).
    if (zoomed && p.type === "mouse" && p.moved) {
      stage.scrollLeft = p.left - dx;
      stage.scrollTop = p.top - dy;
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p || p.id !== event.pointerId) return;
    if (p.moved) suppressClick.current = true;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    // Swipe left or right on touch screens to move between images.
    if (!zoomed && p.type !== "mouse" && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      step(dx < 0 ? 1 : -1);
    }
  };

  /* -----------------------------------------------------------
     Render
     ----------------------------------------------------------- */

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="lightbox-title"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        if (zoomed) setZoomed(false);
        else onRequestClose();
      }}
      onClose={() => {
        // The browser can close a dialog on its own (for example Android's back gesture).
        if (index !== null) onRequestClose();
      }}
    >
      {slide && project && index !== null && (
        <div className={styles.layout} data-frame={media?.frame ?? "none"}>
          <div className={styles.top}>
            <p className={styles.counter}>
              <span className="mxds-srOnly">Project </span>
              {slide.projectIndex + 1}
              <span aria-hidden="true"> / </span>
              <span className="mxds-srOnly"> of </span>
              {SEQUENCE.length}
            </p>
            <button
              type="button"
              className={styles.iconButton}
              onClick={onRequestClose}
              aria-label="Close preview"
            >
              <CloseIcon />
            </button>
          </div>

          <div
            ref={stageRef}
            className={styles.stage}
            data-backdrop={media?.transparent ? backdrop : "dark"}
            data-zoomed={zoomed || undefined}
            data-can-zoom={canZoom || undefined}
            style={media?.color ? { backgroundColor: media.color } : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              pointer.current = null;
            }}
          >
            {media && image && current.status !== "error" && (
              <img
                key={index}
                ref={imageRef}
                src={media.src}
                srcSet={media.srcSet}
                sizes={zoomed ? `${zoomWidth}px` : STAGE_SIZES}
                width={media.width}
                height={media.height}
                alt={image.alt}
                className={styles.image}
                data-lightbox-image=""
                data-ready={current.status === "ready" || undefined}
                style={
                  zoomed
                    ? { width: zoomWidth }
                    : isPage && media.width
                      ? { maxWidth: media.width }
                      : undefined
                }
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
                onClick={handleImageClick}
                onLoad={(event) => {
                  const img = event.currentTarget;
                  setLoad({
                    index,
                    status: "ready",
                    naturalWidth: img.naturalWidth,
                    fitWidth: img.getBoundingClientRect().width,
                  });
                }}
                onError={() => setLoad({ ...current, status: "error" })}
              />
            )}

            {!image && (
              <p className={styles.notice}>
                <span className={styles.noticeName}>{project.name}</span>
                <span>No image for this project yet.</span>
              </p>
            )}

            {image && current.status === "error" && (
              <p className={styles.notice}>
                <span>This image didn’t load.</span>
                <a href={image.src} target="_blank" rel="noopener noreferrer" className="mxds-link">
                  Open the original
                </a>
              </p>
            )}

            {isPage && !zoomed && current.status === "ready" && (
              <p className={styles.hint} aria-hidden="true">
                Scroll to read the full page
              </p>
            )}
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => step(-1)}
              aria-label="Previous image"
            >
              <PrevIcon />
              <span className={styles.navLabel}>Previous</span>
            </button>

            <div className={styles.tools}>
              {media?.transparent && (
                <div className={styles.backdrops} role="group" aria-label="Background">
                  {BACKDROPS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={styles.swatch}
                      data-value={option.value}
                      aria-pressed={backdrop === option.value}
                      aria-label={option.label}
                      title={option.label}
                      onClick={() => setBackdrop(option.value)}
                    />
                  ))}
                </div>
              )}
              {(canZoom || zoomed) && (
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-pressed={zoomed}
                  aria-label="Zoom to full size"
                  title={zoomed ? "Fit to screen" : "Zoom to full size"}
                  onClick={() => setZoomed(!zoomed)}
                >
                  {zoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
                </button>
              )}
            </div>

            <button
              type="button"
              className={styles.navButton}
              onClick={() => step(1)}
              aria-label="Next image"
            >
              <span className={styles.navLabel}>Next</span>
              <NextIcon />
            </button>
          </div>

          <div className={styles.info}>
            <p className={styles.meta}>
              {TYPE_LABELS[project.type].one}, {project.year}
            </p>
            <h2 id="lightbox-title" className={styles.title}>
              {project.name}
            </h2>

            {project.brief && (
              <>
                <h3 className={styles.subhead}>The brief</h3>
                <p className={styles.text}>{project.brief}</p>
              </>
            )}

            <h3 className={styles.subhead}>What I built</h3>
            <p className={styles.text}>{project.description ?? project.summary}</p>

            {project.images.length > 1 && (
              <div className={styles.thumbs} role="group" aria-label="Images in this project">
                {project.images.map((thumb, i) => {
                  const thumbMedia = getMedia(thumb.src, thumb.frame);
                  return (
                    <button
                      key={thumb.src}
                      type="button"
                      className={styles.thumb}
                      data-frame={thumbMedia.frame}
                      aria-current={i === slide.imageIndex ? "true" : undefined}
                      aria-label={`Image ${i + 1} of ${project.images.length}`}
                      onClick={() => goTo(slideIndexFor(project.slug, i))}
                    >
                      <img
                        src={thumbMedia.src}
                        srcSet={thumbMedia.srcSet}
                        sizes="72px"
                        alt=""
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {project.features && project.features.length > 0 && (
              <>
                <h3 className={styles.subhead}>Highlights</h3>
                <ul className={styles.features}>
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}

            {project.links && project.links.length > 0 && (
              <div className={styles.links}>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mxds-btn mxds-btnGhost"
                  >
                    {link.label}
                    <ExternalIcon />
                    <span className="mxds-srOnly">(opens in a new tab)</span>
                  </a>
                ))}
              </div>
            )}

            <p className={styles.cta}>
              Want something like this?{" "}
              <Link href="/contact" className="mxds-link">
                Start a project
              </Link>
            </p>
          </div>
        </div>
      )}
      <p className="mxds-srOnly" aria-live="polite">
        {announcement}
      </p>
    </dialog>
  );
}
