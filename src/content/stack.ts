/* =============================================================
   Tech stack: where each technology is used.

   Only list what is documented in the project features or on the
   pricing page. `project` is the slug of a client project in
   projects.ts that shows the technology in use; it becomes a link
   that opens that project. `pricing` names the tab on /pricing.
   ============================================================= */

export type StackIconName =
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "react"
  | "nextjs"
  | "lua"
  | "fivem"
  | "mysql"
  | "esx"
  | "discord"
  | "database"
  | "api";

export type StackItem = {
  name: string;
  icon: StackIconName;
  /** Slug of a client project that shows this in use. */
  project?: string;
  /** A short documented detail, shown when there is no project link. */
  detail?: string;
};

export type StackGroup = {
  id: string;
  label: string;
  /** One factual line on how the group is used. */
  use: string;
  items: StackItem[];
  /** What I do with it beyond the tools themselves. */
  capabilities?: string[];
  /** Client projects in this area. */
  projects?: string[];
  /** The matching tab on the pricing page. */
  pricing: "web" | "fivem" | "discord";
};

export const STACK: StackGroup[] = [
  {
    id: "web",
    label: "Web",
    use: "Modern websites for businesses and portfolios.",
    items: [
      { name: "HTML", icon: "html" },
      { name: "CSS", icon: "css" },
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
    ],
    projects: ["toughzone-ph"],
    pricing: "web",
  },
  {
    id: "fivem",
    label: "FiveM",
    use: "Custom scripts and systems for roleplay servers in the Philippines and the US.",
    items: [
      { name: "Lua", icon: "lua", project: "hybrid-city" },
      { name: "FiveM", icon: "fivem" },
      { name: "MySQL", icon: "mysql", project: "ohana-city-v2" },
      { name: "ESX", icon: "esx", project: "haven-city" },
    ],
    capabilities: ["Server management", "Optimization", "Debugging"],
    pricing: "fivem",
  },
  {
    id: "discord",
    label: "Discord bots",
    use: "Custom Discord bots connected to databases and external APIs.",
    items: [
      { name: "Discord", icon: "discord", detail: "Slash commands, buttons, menus and modals" },
      { name: "Databases", icon: "database", detail: "SQL, NoSQL and cloud" },
      { name: "API integration", icon: "api", detail: "External APIs and services" },
    ],
    capabilities: ["Moderation", "Tickets", "Automation", "Logging"],
    pricing: "discord",
  },
];
