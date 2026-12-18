/*
 * Opening and closing a project: the gallery image morphs into the preview
 * image and back, using the View Transitions API. Where that isn't supported,
 * or the visitor prefers reduced motion, the update simply runs (the dialog
 * has its own short fade).
 *
 * While a morph runs, <html data-morph> is set; the preview's image takes the
 * shared name through CSS, the gallery image through an inline style.
 */

const NAME = "work-art";

export function canMorph() {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** The first candidate that is rendered and at least partly on screen. */
export function onScreen(...candidates: (Element | null | undefined)[]): HTMLElement | null {
  for (const element of candidates) {
    if (!(element instanceof HTMLElement)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    if (rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth) {
      return element;
    }
  }
  return null;
}

/** Resolves when the image is ready to paint, or after `timeout` ms. */
export function imageReady(image: HTMLImageElement | null | undefined, timeout = 300) {
  if (!image || (image.complete && image.naturalWidth > 0)) return Promise.resolve();
  return Promise.race([
    image.decode().catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeout)),
  ]);
}

/**
 * Runs `update` (which opens or closes the preview) as a morph between
 * `galleryImage` and the preview image. `update` must leave the DOM in its
 * new state by the time its promise resolves.
 */
export function morph(
  direction: "open" | "close",
  galleryImage: HTMLElement | null,
  update: () => void | Promise<void>,
) {
  if (!galleryImage || !canMorph()) {
    void update();
    return;
  }

  const root = document.documentElement;
  root.dataset.morph = direction;
  if (direction === "open") galleryImage.style.setProperty("view-transition-name", NAME);

  const transition = document.startViewTransition(async () => {
    if (direction === "open") galleryImage.style.removeProperty("view-transition-name");
    else galleryImage.style.setProperty("view-transition-name", NAME);
    await update();
  });

  // A skipped transition still ran the update; just tidy up.
  transition.ready.catch(() => undefined);
  transition.finished
    .catch(() => undefined)
    .finally(() => {
      delete root.dataset.morph;
      galleryImage.style.removeProperty("view-transition-name");
    });
}
