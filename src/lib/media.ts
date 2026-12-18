import manifest from "@/content/media.json";
import type { ImageFrame } from "@/content/projects";

type Variant = [width: number, url: string];

type ManifestEntry = {
  width: number;
  height: number;
  frame: ImageFrame;
  transparent: boolean;
  color: string;
  srcset: Variant[];
  poster?: Variant[];
};

const MEDIA = manifest as unknown as Record<string, ManifestEntry>;

export type Media = {
  /** Smallest sensible file, used as the plain `src`. */
  src: string;
  srcSet?: string;
  /** Largest file, used when zooming in. */
  full: string;
  /** Pixel width of `full`, when known. */
  fullWidth?: number;
  width?: number;
  height?: number;
  frame: ImageFrame;
  transparent: boolean;
  /** Placeholder colour for opaque images while they load. */
  color?: string;
  /** Top-of-page crop for long page captures. */
  poster?: { src: string; srcSet: string };
  /** False when `npm run images` hasn't processed this image yet. */
  optimized: boolean;
};

const toSrcSet = (variants: Variant[]) => variants.map(([w, url]) => `${url} ${w}w`).join(", ");

const pick = (variants: Variant[], width: number) =>
  (variants.find(([w]) => w >= width) ?? variants[variants.length - 1])[1];

const warned = new Set<string>();

export function getMedia(src: string, frame?: ImageFrame): Media {
  const entry = MEDIA[src];

  if (!entry) {
    if (process.env.NODE_ENV === "development" && !warned.has(src)) {
      warned.add(src);
      console.warn(`[media] ${src} has no web-sized copies yet. Run \`npm run images\`.`);
    }
    return { src, full: src, frame: frame ?? "mark", transparent: true, optimized: false };
  }

  return {
    src: pick(entry.srcset, 640),
    srcSet: toSrcSet(entry.srcset),
    full: entry.srcset[entry.srcset.length - 1][1],
    fullWidth: entry.srcset[entry.srcset.length - 1][0],
    width: entry.width,
    height: entry.height,
    frame: frame ?? entry.frame,
    transparent: entry.transparent,
    color: entry.transparent ? undefined : entry.color,
    poster: entry.poster
      ? { src: pick(entry.poster, 640), srcSet: toSrcSet(entry.poster) }
      : undefined,
    optimized: true,
  };
}
