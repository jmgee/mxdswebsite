/* =============================================================
   Tech stack: where each technology is used.

   Only list what is documented. `project` is the slug of a client
   project in projects.ts that shows the technology in use (from its
   features); it becomes a link that opens that project.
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
  },
  {
    id: "discord",
    label: "Discord bots",
    use: "Custom Discord bots connected to databases and external APIs.",
    items: [
      { name: "Bot development", icon: "discord" },
      { name: "Database integration", icon: "database" },
      { name: "API integration", icon: "api" },
    ],
  },
];
