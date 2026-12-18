/*
 * Makes web-sized WebP copies of every project image (and the site logo and
 * portrait) and records each image's size and framing for the gallery.
 *
 *   npm run images              process new images, keep existing ones
 *   npm run images -- --force   redo every image
 *
 * Writes public/media/*.webp and src/content/media.json. Commit both.
 * Originals are cached in .cache/media so reruns don't download again.
 *
 * Needs Node 22.18 or newer (it reads src/content/projects.ts directly).
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "media");
const CACHE_DIR = path.join(ROOT, ".cache", "media");
const MANIFEST_PATH = path.join(ROOT, "src", "content", "media.json");

/** Widths written for every image (never upscaled). The largest doubles as the zoom view. */
const WIDTHS = [320, 640, 1024, 1600, 2400, 3200];
/** Card crops for long page captures: the top of the page at 16:10. */
const POSTER_WIDTHS = [640, 1024];
const PAGE_RATIO = 1.6;
const FORCE = process.argv.includes("--force");

sharp.cache(false);

async function loadSources() {
  try {
    const { PROJECTS } = await import("../src/content/projects.ts");
    const { SITE } = await import("../src/lib/site.ts");
    const sources = new Map();
    for (const project of PROJECTS) {
      for (const image of project.images) sources.set(image.src, image.frame);
    }
    sources.set(SITE.logoUrl, "mark");
    sources.set(SITE.portraitUrl, "photo");
    return sources;
  } catch (error) {
    console.error(
      "Could not read src/content/projects.ts. This script needs Node 22.18 or newer " +
        `(you have ${process.version}).\n`,
      error,
    );
    process.exit(1);
  }
}

const hash = (value) => createHash("sha1").update(value).digest("hex");

function baseName(src) {
  const pathname = src.startsWith("/") ? src : new URL(src).pathname;
  const name = path.basename(pathname, path.extname(pathname));
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "image";
}

async function readOriginal(src) {
  if (src.startsWith("/")) return readFile(path.join(ROOT, "public", src));

  const cached = path.join(CACHE_DIR, hash(src));
  if (existsSync(cached)) return readFile(cached);

  const response = await fetch(src);
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${src}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(cached, buffer);
  return buffer;
}

const toHex = ({ r, g, b }) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

async function processImage(src, frameOverride) {
  const input = await readOriginal(src);
  const base = sharp(input, { limitInputPixels: false }).rotate();
  const meta = await base.metadata();
  const swap = (meta.orientation ?? 1) >= 5;
  const width = swap ? meta.height : meta.width;
  const height = swap ? meta.width : meta.height;

  const stats = await base.clone().stats();
  const alpha = meta.hasAlpha ? stats.channels[3] : null;
  const transparent = Boolean(alpha && alpha.min < 250);

  const frame =
    frameOverride ?? (transparent ? "mark" : height / width >= PAGE_RATIO ? "page" : "photo");

  const stem = `${baseName(src)}-${hash(src).slice(0, 6)}`;
  const largest = Math.min(width, WIDTHS.at(-1));
  const widths = [...new Set([...WIDTHS.filter((w) => w < largest), largest])];
  const webp = { quality: frame === "mark" ? 88 : 80, alphaQuality: 90, effort: 5 };

  const srcset = [];
  for (const w of widths) {
    const file = `${stem}-${w}.webp`;
    await base
      .clone()
      .resize({ width: w, withoutEnlargement: true })
      .webp(webp)
      .toFile(path.join(OUT_DIR, file));
    srcset.push([w, `/media/${file}`]);
  }

  let poster;
  if (frame === "page") {
    poster = [];
    for (const w of POSTER_WIDTHS.filter((pw) => pw <= width)) {
      const file = `${stem}-poster-${w}.webp`;
      await base
        .clone()
        .extract({ left: 0, top: 0, width, height: Math.min(height, Math.round(width / 1.6)) })
        .resize({ width: w })
        .webp(webp)
        .toFile(path.join(OUT_DIR, file));
      poster.push([w, `/media/${file}`]);
    }
  }

  return {
    width,
    height,
    frame,
    transparent,
    color: toHex(stats.dominant),
    srcset,
    ...(poster ? { poster } : {}),
  };
}

function entryFiles(entry) {
  return [...entry.srcset, ...(entry.poster ?? [])].map(([, url]) => path.basename(url));
}

async function main() {
  const sources = await loadSources();
  await mkdir(OUT_DIR, { recursive: true });

  const previous = existsSync(MANIFEST_PATH)
    ? JSON.parse(await readFile(MANIFEST_PATH, "utf8"))
    : {};

  const manifest = {};
  const failed = [];
  let made = 0;

  for (const [src, frameOverride] of sources) {
    const old = previous[src];
    const upToDate =
      old &&
      !FORCE &&
      (frameOverride === undefined || old.frame === frameOverride) &&
      entryFiles(old).every((file) => existsSync(path.join(OUT_DIR, file)));

    if (upToDate) {
      manifest[src] = old;
      continue;
    }

    process.stdout.write(`  ${src}\n`);
    try {
      manifest[src] = await processImage(src, frameOverride);
      made += 1;
    } catch (error) {
      failed.push(src);
      console.error(`    skipped: ${error.message}`);
    }
  }

  // Remove files no longer referenced by any image.
  const keep = new Set(Object.values(manifest).flatMap(entryFiles));
  let removed = 0;
  for (const file of await readdir(OUT_DIR)) {
    if (file.endsWith(".webp") && !keep.has(file)) {
      await unlink(path.join(OUT_DIR, file));
      removed += 1;
    }
  }

  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(
    `\nImages: ${made} processed, ${Object.keys(manifest).length - made} unchanged, ` +
      `${removed} old files removed.`,
  );
  if (failed.length) {
    console.error(
      `${failed.length} image(s) could not be processed and will load from the original URL:\n` +
        failed.map((src) => `  ${src}`).join("\n"),
    );
    process.exitCode = 1;
  }
}

main();
