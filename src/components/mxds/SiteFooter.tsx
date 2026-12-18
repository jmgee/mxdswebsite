import { SITE } from "@/lib/site";
import { getMedia } from "@/lib/media";

const logo = getMedia(SITE.logoUrl, "mark");

export default function SiteFooter() {
  return (
    <footer className="mxds-footer">
      <div className="mxds-container mxds-footerInner">
        <img
          src={logo.src}
          srcSet={logo.srcSet}
          sizes="56px"
          width={56}
          height={56}
          alt={SITE.name}
          className="mxds-footerLogo"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <span>
          © 2026 {SITE.owner}, {SITE.role}. All rights reserved.
        </span>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </div>
    </footer>
  );
}
