import type { Metadata } from "next";
import Home from "../page";

/* Older links to /profile show the homepage. */
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default Home;
