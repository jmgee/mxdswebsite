/* =============================================================
   Client work: the one place to add a project.

   1. Copy an entry below and fill it in. The archive lists the newest
      year first; inside a year, featured projects lead and the order
      here is kept.
   2. Run `npm run images` to make web-sized copies of its images
      (written to public/media and src/content/media.json). Commit them.
      Skipping this still works, the gallery just loads the originals.

   Images can be a full URL (https://…) or a file you put in /public,
   written as "/work/my-client/home.png".
   ============================================================= */

export type ProjectType = "website" | "fivem" | "discord-bot";

/**
 * How an image is framed. Leave it out and the gallery decides from the
 * file itself: transparent images are treated as "mark", images at least
 * 1.6× taller than wide as "page", everything else as "photo".
 *
 * - "mark":  logo or emblem, shown whole on a plain stage
 * - "photo": fills its frame in the gallery, shown whole in the preview
 * - "page":  long website capture, previewed in a scrolling view
 */
export type ImageFrame = "mark" | "photo" | "page";

export type ProjectImage = {
  src: string;
  /** What the image shows, read out by screen readers. */
  alt: string;
  frame?: ImageFrame;
};

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  name: string;
  year: number;
  type: ProjectType;
  /** One short line shown with the artwork in the gallery. */
  summary: string;
  /** What the client asked for. Shown as "The brief" in the preview when present. */
  brief?: string;
  /** What you built. Shown as "What I built" in the preview. Falls back to the summary. */
  description?: string;
  /** Details worth noticing, shown as "Highlights" in the preview. */
  features?: string[];
  /** The first image is the cover: put the strongest one first. */
  images: ProjectImage[];
  links?: ProjectLink[];
  /** Lead its year in the archive and appear in the homepage hero (the newest one). */
  featured?: boolean;
  /** Optional custom id for links like /#work-my-client. Made from the name if left out. */
  slug?: string;
};

const CDN = "https://r2.fivemanage.com/j8pmvTQ4T0tTaPRfv1JNy";

export const PROJECTS: Project[] = [
  /* ---------------------------------------------------------
     Websites
     --------------------------------------------------------- */
  {
    name: "Toughzone PH",
    year: 2026,
    type: "website",
    featured: true,
    summary: "E-commerce website for a Filipino streetwear brand.",
    description:
      "A modern e-commerce website for Toughzone PH, designed to showcase the brand and provide customers with a streamlined online shopping experience.",
    images: [
      {
        src: `${CDN}/_DSC9841.jpg`,
        alt: "Toughzone PH campaign photo: a crew in Toughzone tees and shorts posing in an alley.",
      },
      {
        src: `${CDN}/tzmain.png`,
        alt: "Toughzone PH logo, a chrome TZ monogram.",
      },
    ],
    links: [{ label: "Visit toughzoneph.com", href: "https://toughzoneph.com/" }],
  },

  /* ---------------------------------------------------------
     FiveM servers
     --------------------------------------------------------- */
  {
    name: "Hybrid City",
    year: 2026,
    type: "fivem",
    summary: "PVP and car-community roleplay server, PH.",
    description:
      "An immersive PVP and car-community PH roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/hybrid1024.png`, alt: "Hybrid City logo in pink graffiti lettering." }],
    links: [{ label: "Join the Discord", href: "https://discord.gg/mcF9FS3ZJN" }],
  },
  {
    name: "Ohana City V2",
    year: 2026,
    type: "fivem",
    summary: "Filipino roleplay server.",
    description: "An immersive PH roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/Ohana1024.png`, alt: "Ohana City V2 logo framed by tropical flowers." }],
    links: [{ label: "Join the Discord", href: "https://discord.gg/NtfMAvJ8jG" }],
  },
  {
    name: "Rivals City",
    year: 2025,
    type: "fivem",
    summary: "Barilan (PVP) roleplay server, PH.",
    description: "An immersive PVP, PH-based roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/rivals1024.png`, alt: "Rivals City logo, a comic-style yellow R." }],
  },
  {
    name: "Highdays Cali",
    year: 2025,
    type: "fivem",
    summary: "Barilan (PVP) roleplay server, PH.",
    description: "An immersive PVP, PH-based roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/highdays1024.png`, alt: "Highdays Cali logo with an illustrated portrait and pink lettering." }],
  },
  {
    name: "BINI City",
    year: 2025,
    type: "fivem",
    summary: "Roleplay server.",
    description: "An immersive roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/bini1024.png`, alt: "BINI City logo in pink bubble lettering." }],
    links: [{ label: "Join the Discord", href: "https://discord.gg/nyXBkduAJb" }],
  },
  {
    name: "District 8",
    year: 2025,
    type: "fivem",
    summary: "US roleplay server.",
    description: "An immersive US roleplay server with custom scripts and systems.",
    features: ["Optimized scripts", "Advanced Lua scripting", "MySQL database integration"],
    images: [{ src: `${CDN}/district8.png`, alt: "District 8 emblem, a dark skyline badge with a red 8." }],
  },
  {
    name: "The Hallows City: Blackout",
    year: 2025,
    type: "fivem",
    summary: "Zombie server with loot and crafting.",
    description: "An immersive zombie server with custom scripts and systems.",
    features: ["Zombie server", "Loot and crafting", "Realistic zombie system"],
    images: [{ src: `${CDN}/thc.png`, alt: "The Hallows City: Blackout emblem with a zombie silhouette." }],
  },
  {
    name: "SouthSide City",
    year: 2025,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Custom gang system", "Custom businesses", "Whitelisted jobs"],
    images: [{ src: `${CDN}/ss1024.png`, alt: "SouthSide City logo over a red and teal skyline." }],
  },
  {
    name: "Cavite City Reborn",
    year: 2025,
    type: "fivem",
    summary: "Serious roleplay server.",
    description: "An immersive serious RP server with custom scripts and systems.",
    features: ["Serious RP", "Custom scripts", "Realistic life"],
    images: [{ src: `${CDN}/cavite1024.png`, alt: "Cavite City Reborn title card over a neon skyline." }],
  },
  {
    name: "Escolta RP",
    year: 2024,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Semi-serious RP", "Friendly staff", "Mid economy"],
    images: [{ src: `${CDN}/escolta1024.png`, alt: "Escolta RP emblem in gold with a sunburst." }],
  },
  {
    // The logo at trinity1024.png returned 404 (checked 18 Dec 2026).
    // Re-upload it and add it to `images` to give this card its artwork.
    name: "Trinity Roleplay",
    year: 2024,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Custom jobs", "Progression systems", "Advanced Lua scripting"],
    images: [],
  },
  {
    name: "City of Hope Reunited",
    year: 2024,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Semi-serious RP", "Custom scripts", "Optimized resources"],
    images: [{ src: `${CDN}/COH_1024.png`, alt: "City of Hope Reunited wordmark in yellow." }],
  },
  {
    name: "Blackrose Roleplay",
    year: 2024,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Running since 2021", "Custom scripts", "Optimized resources"],
    images: [{ src: `${CDN}/br1024.png`, alt: "Blackrose Roleplay emblem with a skull and red roses." }],
  },
  {
    name: "Autonomy RP",
    year: 2024,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Custom businesses", "Serious RP", "Custom scripts"],
    images: [{ src: `${CDN}/autonomy1024.png`, alt: "Autonomy Roleplay emblem with a gold A over a sunset city." }],
  },
  {
    name: "New Horizon RP",
    year: 2024,
    type: "fivem",
    summary: "Serious roleplay server.",
    description: "An immersive serious RP server with custom scripts and systems.",
    features: ["Serious RP", "Friendly staff", "Beginner-friendly"],
    images: [{ src: `${CDN}/newhorizon1024.png`, alt: "New Horizon Roleplay script logo over palm trees." }],
  },
  {
    name: "Haven City",
    year: 2024,
    type: "fivem",
    summary: "Serious roleplay server.",
    description: "An immersive serious RP server with custom scripts and systems.",
    features: ["Serious RP", "ESX framework", "Beginner-friendly"],
    images: [{ src: `${CDN}/HAVEN_1024.png`, alt: "Haven City Roleplay badge in black and white." }],
  },
  {
    name: "Majesty City V2",
    year: 2023,
    type: "fivem",
    summary: "Semi-serious roleplay server.",
    description: "An immersive semi-serious RP server with custom scripts and systems.",
    features: ["Gangs vs police", "Advanced car dealer system", "Custom framework"],
    images: [{ src: `${CDN}/mjsty_1024.png`, alt: "Majesty City logo in purple crystal shapes." }],
  },

  /* ---------------------------------------------------------
     Discord bots: none listed yet. Example:

     {
       name: "Community Bot",
       year: 2027,
       type: "discord-bot",
       summary: "Moderation and ticket bot.",
       images: [{ src: "/work/community-bot/avatar.png", alt: "Bot avatar." }],
       links: [{ label: "View on GitHub", href: "https://github.com/…" }],
     },
     --------------------------------------------------------- */
];
