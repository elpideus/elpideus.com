"use client";

/**
 * Picks the build.
 *
 * Two separate sites live in this repository by choice: a desktop star map that
 * is flown with a mouse, and a phone build that is scrolled with a thumb.
 * They share content, graph and state, and nothing else. Neither is a responsive
 * variant of the other, so the choice is made once, here, and each build is
 * code split behind it: a phone never downloads the desktop scene and a laptop
 * never downloads the phone build.
 *
 * The server makes the first call from the user agent, which is what keeps the
 * heavy build off phones entirely. The client may only add to that verdict.
 *
 * The opening and the sound control belong to neither build. They are here, outside
 * the split, so that they are in the first HTML the server sends and are never
 * mounted twice.
 */

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

import { Epilogue } from "@/components/ending/Epilogue";
import { useAside } from "@/components/ending/useAside";
import { Opening } from "@/components/opening/Opening";
import { OpeningLanguages } from "@/components/opening/OpeningLanguages";
import { SoundControl } from "@/components/sound/SoundControl";
import { StarId } from "@/lib/graph/types";
import { useHandheld } from "@/lib/hooks/useHandheld";
import { usePageTitle } from "@/lib/hooks/usePageTitle";
import { starFromPath } from "@/lib/seo/routes";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

const DesktopApp = dynamic(() =>
  import("@/components/DesktopApp").then((module) => module.DesktopApp),
);

const MobileApp = dynamic(() =>
  import("@/components/mobile/MobileApp").then((module) => module.MobileApp),
);

/**
 * With script turned off there is no map to wait for, so the readable twin of the
 * star is shown as the page it already is. Mirrors `:target` in `opening.css`.
 */
const WITHOUT_SCRIPT = `
html, body { height: auto; overflow: auto; }
body > :not(.star-document) { display: none !important; }
.star-document {
  position: static; width: auto; max-width: 42rem; height: auto; margin: 0 auto;
  padding: 3rem 1.5rem 5rem; overflow: visible; clip-path: none; white-space: normal;
  font-size: 1.0625rem; line-height: 1.6;
}`;

export interface SiteRootProps {
  readonly handheld: boolean;
}

export function SiteRoot({ handheld }: SiteRootProps) {
  const touch = useHandheld(handheld);
  const star = starFromPath(usePathname());
  const phase = useOpening((state) => state.phase);
  const aside = useAside();
  usePageTitle();

  return (
    <>
      <noscript>
        <style>{WITHOUT_SCRIPT}</style>
      </noscript>
      <Opening
        star={star ?? StarId.Sirius}
        handheld={touch}
        direct={star !== StarId.Sirius}
      />
      <SoundControl />
      <OpeningLanguages />
      {/* What the eclipse, the ending or a visitor's star covers must not be reached either. */}
      <div
        className="contents"
        data-opening={phase}
        data-aside={aside}
        inert={phase === OpeningPhase.Loading || aside}
      >
        {touch ? <MobileApp /> : <DesktopApp />}
      </div>
      {/* After the site, so that it takes the focus only once the site has let go of it. */}
      <Epilogue handheld={touch} />
    </>
  );
}
