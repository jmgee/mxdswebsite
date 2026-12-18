import type { Metadata } from "next";
import { ContactPanel } from "@/components/site/ContactPanel";

export const metadata: Metadata = {
  title: "Contact | M Developments",
  description:
    "Contact M Developments for FiveM development, custom scripts, server work, websites and Discord bots.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div
      className="mxds-container"
      style={{ paddingBlock: "clamp(32px, 6vw, 72px) clamp(56px, 8vw, 104px)" }}
    >
      <ContactPanel titleLevel={1} />
    </div>
  );
}
