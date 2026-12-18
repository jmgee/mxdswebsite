import type { Metadata } from "next";
import { WorkGallery } from "@/components/work/WorkGallery";

export const metadata: Metadata = {
  title: "Client work | M Developments",
  description:
    "FiveM servers, websites and Discord bots built for clients by M Developments. Open any project to see it full size.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <div className="mxds-container" style={{ paddingTop: "clamp(40px, 6vw, 72px)" }}>
      <WorkGallery titleLevel={1} />
    </div>
  );
}
