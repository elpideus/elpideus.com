"use client";

/**
 * Root of the phone and tablet build.
 *
 * A different shape of site from the desktop map, sharing its content, its graph and
 * its journey, and none of its chrome. Here the page scrolls, and the scroll is the
 * journey: see `useJourneyScroll`. One composition serves a phone and a tablet, upright
 * and on their sides, because what changes between them is where the star stands and
 * how large the type is, and both are lengths in `hand-lengths.css`.
 *
 * Bottom to top: the sky, the dark the words stand on, the words, the shades of the two
 * edges, the map, and the edges. The opening and the sound control are over all of it
 * and belong to `SiteRoot`.
 */

import "@/styles/hand.css";

import { useEffect, useRef } from "react";

import { EndingDoor } from "@/components/ending/EndingDoor";
import { useCopy } from "@/components/language/LanguageProvider";
import { getStar } from "@/lib/graph/nodes";
import { useTiltEngine } from "@/lib/hooks/useDeviceTilt";
import { usePathRoute } from "@/lib/hooks/usePathRoute";
import { useSteps } from "@/lib/hooks/useSteps";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";

import { Column } from "./Column";
import { BottomLine, TopEdge } from "./Edges";
import { SkyMap } from "./SkyMap";
import { MobileSky } from "./sky/MobileSky";
import { Words, useStage } from "./stage";
import { useJourneyScroll } from "./useJourneyScroll";
import { useLean } from "./useLean";

/** The one accent on the site is the colour of the star in view. */
function useStarColour(): void {
  const colour = useJourney((state) => getStar(state.focus).color);
  useEffect(() => {
    document.documentElement.style.setProperty("--star", colour);
  }, [colour]);
}

export function MobileApp() {
  const { frame } = useCopy();
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLElement>(null);
  const column = useRef<HTMLDivElement>(null);

  // The history has to be written before the address in it is.
  useSteps();
  usePathRoute();
  useTiltEngine();
  useStarColour();
  useLean(root);
  useJourneyScroll({ root, sky, box, flow, column });

  const words = useStage((state) => state.words);
  const inProject = useStage((state) => state.project !== null);
  const mapOpen = useMap((state) => state.open);

  const skip = () => {
    const scene = root.current?.querySelector("[data-project]") ?? root.current?.querySelector(".hand-scene[data-lit]");
    scene?.querySelector<HTMLElement>("[data-title]")?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className="hand" data-words={words} data-map={mapOpen}>
      <button type="button" className="skip button" onClick={skip}>
        {frame.skip}
      </button>

      <div ref={sky} className="hand-sky">
        <MobileSky />
      </div>
      <div ref={box} className="hand-measure" aria-hidden="true">
        <i />
      </div>
      <div className="hand-scrim" aria-hidden="true" />

      <div data-interface="" className="hand-frame">
        <TopEdge />
        <BottomLine />
      </div>

      <main ref={flow} className="hand-flow" inert={words === Words.Dark}>
        <Column ref={column} />
      </main>

      {/*
       * The place for the ending: open sky under the last star, the end of the page, and
       * outside `main`, which is inert while anything stands in front of it. Whatever asks
       * for one more pull is mounted in here. What scrolls is the document, whose end is
       * at `scrollHeight - window.innerHeight`: `clientHeight` leaves out the height of a
       * browser bar that has been put away.
       */}
      <div className="hand-ending" hidden={inProject}>
        <EndingDoor />
      </div>

      <div data-interface="" aria-hidden="true">
        <div className="hand-shade" />
        <div className="hand-corner" />
      </div>

      <SkyMap />
    </div>
  );
}
