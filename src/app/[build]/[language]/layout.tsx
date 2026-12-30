import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";

import "../../globals.css";
import { Spoken } from "@/components/language/Spoken";
import { Visits } from "@/components/seo/Visits";
import { today } from "@/lib/day";
import { FOLLOW_CHOICE } from "@/lib/i18n/choice";
import { siteMetadata } from "@/lib/seo/metadata";

import { PAGES, languageOf, type PageParams } from "./params";

/**
 * One family for the whole site, on its width and weight axes: scene titles are
 * the same letters as the body, opened up wide and thin.
 */
const monaSans = Mona_Sans({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-mona-sans",
  display: "swap",
});

/** Once a day, because an age, a distance in years and the light of a star all move on. */
export const revalidate = 86400;

export function generateStaticParams(): PageParams[] {
  return [...PAGES];
}

export interface RootLayoutProps {
  readonly params: Promise<PageParams>;
  readonly children: ReactNode;
}

export async function generateMetadata({ params }: RootLayoutProps): Promise<Metadata> {
  return siteMetadata(await languageOf(params));
}

export const viewport: Viewport = {
  themeColor: "#040404",
  colorScheme: "dark",
  // The handheld build puts chrome against both edges of the screen, so it has
  // to be told about the notch rather than laid out inside it.
  viewportFit: "cover",
};

/**
 * The document shell only: fonts, tokens, the head and the language.
 *
 * The map is mounted one level down, by the layout of the `(map)` group, so
 * pages that are not part of the map (the 404) do not get a star field behind them.
 */
export default async function RootLayout({ params, children }: RootLayoutProps) {
  const language = await languageOf(params);
  return (
    // The script below may take the page away before React has seen it.
    <html lang={language} className={monaSans.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: FOLLOW_CHOICE }} />
        <Spoken language={language} madeOn={today()}>
          {children}
          <Visits />
        </Spoken>
      </body>
    </html>
  );
}
