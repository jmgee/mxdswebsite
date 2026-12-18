/*
 * Turns the project list into what the gallery shows: one archive in
 * year order (newest first), and the flat sequence of images the preview
 * steps through. Edit projects in src/content/projects.ts.
 */
import { PROJECTS, type Project, type ProjectType } from "@/content/projects";

export type WorkItem = Project & {
  slug: string;
  /** DOM id of the item's gallery entry, also used in links like /#work-hybrid-city. */
  anchor: string;
};

export type WorkSlide = {
  project: WorkItem;
  /** Position of the project in the archive order. */
  projectIndex: number;
  /** Index into project.images, or -1 for a project without images. */
  imageIndex: number;
};

export const TYPE_LABELS: Record<ProjectType, { one: string; many: string }> = {
  website: { one: "Website", many: "Websites" },
  fivem: { one: "FiveM server", many: "FiveM servers" },
  "discord-bot": { one: "Discord bot", many: "Discord bots" },
};

/** Lower-case forms for use inside a sentence. */
const NOUNS: Record<ProjectType, [one: string, many: string]> = {
  website: ["website", "websites"],
  fivem: ["FiveM server", "FiveM servers"],
  "discord-bot": ["Discord bot", "Discord bots"],
};

const TYPE_ORDER: ProjectType[] = ["fivem", "website", "discord-bot"];

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const ALL: WorkItem[] = PROJECTS.map((project) => {
  const slug = project.slug ?? slugify(project.name);
  return { ...project, slug, anchor: `work-${slug}` };
});

if (process.env.NODE_ENV === "development") {
  const seen = new Set<string>();
  for (const item of ALL) {
    if (seen.has(item.slug)) {
      console.warn(`[work] Two projects share the id "${item.slug}". Give one a custom slug.`);
    }
    seen.add(item.slug);
  }
}

/** Newest year first; inside a year, featured projects lead and the file's order is kept. */
const ORDERED: WorkItem[] = ALL.map((item, order) => ({ item, order }))
  .sort(
    (a, b) =>
      b.item.year - a.item.year ||
      Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured)) ||
      a.order - b.order,
  )
  .map(({ item }) => item);

export type WorkYear = { year: number; items: WorkItem[] };

export const YEARS: WorkYear[] = [];
for (const item of ORDERED) {
  const last = YEARS[YEARS.length - 1];
  if (last?.year === item.year) last.items.push(item);
  else YEARS.push({ year: item.year, items: [item] });
}

/** Every project in archive order. */
export const SEQUENCE: WorkItem[] = ORDERED;

export const FEATURED: WorkItem[] = ORDERED.filter((item) => item.featured);

export function projectBySlug(slug: string) {
  return ALL.find((item) => item.slug === slug);
}

/** Every image in archive order; the preview's arrows step through these. */
export const SLIDES: WorkSlide[] = SEQUENCE.flatMap((project, projectIndex) =>
  project.images.length > 0
    ? project.images.map((_, imageIndex) => ({ project, projectIndex, imageIndex }))
    : [{ project, projectIndex, imageIndex: -1 }],
);

export function slideIndexFor(slug: string, imageIndex = 0) {
  const exact = SLIDES.findIndex(
    (slide) => slide.project.slug === slug && Math.max(slide.imageIndex, 0) === imageIndex,
  );
  return exact >= 0 ? exact : SLIDES.findIndex((slide) => slide.project.slug === slug);
}

/** Facts for the gallery intro, counted from the data. */
export function workSummary() {
  const counts = TYPE_ORDER.map((type) => ({
    type,
    count: ALL.filter((item) => item.type === type).length,
  })).filter(({ count }) => count > 0);

  const years = ALL.map((item) => item.year);
  const parts = counts.map(({ type, count }) => `${count} ${NOUNS[type][count === 1 ? 0 : 1]}`);
  const list =
    parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];

  return {
    list: list ?? "",
    from: Math.min(...years),
    to: Math.max(...years),
  };
}
