import type { MetadataRoute } from "next";

import { SITE } from "@/lib/content/links";
import { pagesIn } from "@/lib/content/server";
import { StarId } from "@/lib/graph/types";
import { DEFAULT_LANGUAGE } from "@/lib/i18n/language";
import { starPageCopy } from "@/lib/seo/pages";

/**
 * Installability is not the point here: the manifest exists so the name, the
 * colours and the icon are declared once, in the place search engines and
 * mobile browsers look for them.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: starPageCopy(StarId.Sirius, DEFAULT_LANGUAGE).title,
    short_name: SITE.name,
    description: pagesIn(DEFAULT_LANGUAGE).site,
    lang: DEFAULT_LANGUAGE,
    start_url: "/",
    display: "standalone",
    background_color: "#040404",
    theme_color: "#040404",
    categories: ["portfolio", "developer", "design"],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
