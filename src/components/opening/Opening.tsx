"use client";

/**
 * The first thing anyone sees: a name, and a total eclipse.
 *
 * The page arrives from the server with all of it already drawn in HTML and CSS,
 * so the name is on screen before a line of script has run. The eclipse is the
 * site's own mark, a ring with a dark disc in it, and the light travelling round
 * its rim is the real progress of everything still loading. When it is done it waits
 * for a click, and then the disc slides away and the light behind it is the actual star.
 *
 * This file is only the picture. `conductor.ts` decides when, `eclipse.ts` how.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

import "@/styles/opening.css";
import "@/styles/hand-lengths.css";

import { useCopy } from "@/components/language/LanguageProvider";
import { PROFILE } from "@/lib/content/profile";
import { getStar, starFromFragment } from "@/lib/graph/nodes";
import type { StarId } from "@/lib/graph/types";
import { MARK_HANDHELD } from "@/lib/hooks/useHandheld";
import { TravelIntent, useJourney } from "@/lib/state/journey";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

import { Conductor } from "./conductor";
import { Layer } from "./eclipse";

/** Up to this width the smaller photographs are sharp enough. */
const SMALL_SCREEN = "(max-width: 899px)";

/** Every picture is square. This is what each measures at its smallest. */
const SIDE = {
  inner: 800,
  middle: 800,
  outer: 800,
  limb: 700,
  glare: 640,
  shade: 320,
  seam: 320,
} as const;

/**
 * One picture of the stack. The browser chooses and fetches the file, and the
 * script copies it onto the canvas once it is decoded: a canvas is one finished
 * texture that can be faded and turned without ever being painted again, and it
 * leaves the name as the largest thing the page is measured by.
 */
function Plate({
  name,
  small = false,
  type = "avif",
  first = false,
  className,
  layer,
}: {
  name: keyof typeof SIDE;
  /** Whether there is a smaller file for phones. */
  small?: boolean;
  type?: "avif" | "webp";
  /** The light and its shade are needed at once. The corona can wait for the script. */
  first?: boolean;
  className?: string;
  layer?: Layer;
}) {
  const file = `/eclipse/${name}`;
  return (
    <>
      <picture hidden>
        {small ? (
          <source media={SMALL_SCREEN} type="image/avif" srcSet={`${file}-small.avif`} />
        ) : null}
        {type === "avif" ? <source type="image/avif" srcSet={`${file}.avif`} /> : null}
        <img
          src={`${file}${small ? "-small" : ""}.webp`}
          alt=""
          width={SIDE[name]}
          height={SIDE[name]}
          decoding="async"
          fetchPriority={first ? "high" : "low"}
        />
      </picture>
      <canvas className={className} data-layer={layer} />
    </>
  );
}

export interface OpeningProps {
  readonly star: StarId;
  readonly handheld: boolean;
  /** True for any address but the front door. */
  readonly direct: boolean;
}

export function Opening({ star, handheld, direct }: OpeningProps) {
  const root = useRef<HTMLDivElement>(null);
  const { opening, profile } = useCopy();
  const phase = useOpening((state) => state.phase);
  const ready = useOpening((state) => state.ready);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    // Links from before every star had a path of its own still name it in the fragment.
    const legacy = starFromFragment(window.location.hash.slice(1));
    const first = legacy ?? star;
    // Where the eclipse waits depends on it, and the server cannot have read the fragment.
    if (legacy) root.current.dataset.star = legacy;
    /*
     * The star goes into the store here, before either build has mounted. The phone
     * column and both cameras start from whatever they find in it, and one that finds
     * Sirius first has to fly to the right star while the visitor watches.
     */
    useJourney.getState().focusStar(first, TravelIntent.Deeplink);

    const conductor = new Conductor({
      root: root.current,
      star: first,
      direct: direct || legacy !== null,
      onGone: () => setGone(true),
    });
    conductor.start();
    return () => conductor.dispose();
    // It plays once, for the star the visitor arrived at.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  const loading = phase === OpeningPhase.Loading;
  return (
    <div
      ref={root}
      className="opening"
      data-phase={phase}
      data-ready={ready}
      data-build={handheld ? "handheld" : "desktop"}
      data-star={star}
      style={{ "--star": getStar(star).color } as CSSProperties}
      // "This is taking a while" is not what a search result should say about anybody.
      data-nosnippet=""
      // The script below may have corrected the build before React got here.
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: MARK_HANDHELD }} />
      <div className="opening-ground" />

      <div className="opening-eclipse" aria-hidden="true">
        <div className="opening-photo opening-inner" data-layer={Layer.Inner}>
          <Plate name="inner" small />
        </div>
        <div className="opening-photo opening-middle" data-layer={Layer.Middle}>
          <Plate name="middle" small />
        </div>
        <div className="opening-photo opening-outer" data-layer={Layer.Outer}>
          <Plate name="outer" small />
        </div>
        <div className="opening-shades" data-layer={Layer.Shades}>
          <div className="opening-shade" data-half="right">
            <Plate name="shade" type="webp" first className="opening-wedge" layer={Layer.ShadeRight} />
            <Plate name="seam" type="webp" first className="opening-wedge" />
          </div>
          <div className="opening-shade" data-half="left">
            <Plate name="shade" type="webp" first className="opening-wedge" layer={Layer.ShadeLeft} />
          </div>
        </div>
        <div className="opening-hole" data-layer={Layer.Hole} />
        <div className="opening-burn" data-layer={Layer.Burn} />
        <div className="opening-disc" data-layer={Layer.Disc} />
        <div className="opening-rim" data-layer={Layer.Rim} />
        <div className="opening-head" data-layer={Layer.Head}>
          <div className="opening-photo opening-limb" data-layer={Layer.Limb}>
            <Plate name="limb" small first />
          </div>
          <div className="opening-bead">
            <div className="opening-photo opening-glare" data-layer={Layer.Glare}>
              <Plate name="glare" first />
            </div>
          </div>
        </div>
      </div>

      <div className="opening-words">
        <p className="opening-name">
          {PROFILE.name.split(" ").map((word) => (
            <span key={word}>
              {word}
              <br />
            </span>
          ))}
        </p>
        <p className="opening-role" data-spoken="">
          {profile.role}
        </p>
      </div>

      <p className="sr-only" role="status">
        {loading ? (ready ? opening.ready : opening.loading) : ""}
      </p>
      {/* Shown by the styles alone, for a visit where the script never turned up. */}
      <p className="opening-slow">
        {opening.slow} <a href="#text">{opening.readInstead}</a>
      </p>
    </div>
  );
}
