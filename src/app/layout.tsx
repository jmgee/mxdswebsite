import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";
import TopNav from "@/components/mxds/TopNav";
import SiteFooter from "@/components/mxds/SiteFooter";

/* Interface text and captions: the two weights the design uses. */
const ui = Geist({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-geist",
});

/*
 * Display: one variable file. Its optical-size axis tightens the letters at
 * large sizes and its width axis gives the condensed MXDS wordmark; next/font
 * only loads those axes together with the weight range.
 */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mdevelopments.xyz"),
  title: "MXDS: FiveM servers, websites and Discord bots",
  description:
    "Client work by mxds (M Developments): FiveM servers, websites and Discord bots. Browse the archive and get in touch.",
};

export const viewport: Viewport = {
  themeColor: "#232528",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${display.variable}`}>
      <body>
        <a href="#main" className="mxds-skip">
          Skip to content
        </a>
        <div className="mxds-shell">
          <TopNav />
          <main id="main" className="mxds-main">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
