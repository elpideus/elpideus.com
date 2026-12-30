"use client";

/**
 * The scene track: where in the film the visitor is, and every other place in it.
 *
 * One line cut into nine chapters, each with its name. It fills like the bar of a
 * player, and it is the flight that fills it: the light runs along the line at the
 * pace the camera crosses the sky. Pulling at the end of a scene starts the next
 * segment before anything else has moved.
 */

import { useEffect, useRef } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { StarLink } from "@/components/ui/primitives";
import { JOURNEY, getStar, journeyIndexOf } from "@/lib/graph/nodes";
import type { StarId } from "@/lib/graph/types";
import { subscribeFlight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { pull } from "@/lib/state/pull";
import { clamp, lerp } from "@/lib/three/math";

import { departures } from "./departures";

/** How much of a segment a full pull lights up. */
const PULL_REACH = 0.42;
/** How quickly the line follows when no flight is setting the pace, as a share per frame. */
const FOLLOW = 0.22;

/** How far the line is lit with a star in view: up to the end of its own segment. */
function reachOf(id: StarId): number {
  const star = getStar(id);
  return journeyIndexOf(star.parent ?? id) + 1;
}

function eased(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function SceneTrack() {
  const { frame, map, star } = useCopy();
  const index = useJourney((state) => state.index);
  const mapOpen = useMap((state) => state.open);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!list.current) return;
    const fills = [...list.current.querySelectorAll<HTMLElement>("[data-fill]")];
    const departed = departures();
    let drawn = -1;
    let reach = reachOf(useJourney.getState().focus);
    let start = reach;

    const draw = () => {
      if (Math.abs(reach - drawn) < 0.0005) return;
      drawn = reach;
      fills.forEach((fill, segment) => {
        fill.style.transform = `scaleX(${clamp(reach - segment, 0, 1).toFixed(4)})`;
      });
    };

    draw();
    return subscribeFlight((flight) => {
      if (departed(flight)) start = reach;
      if (flight.active) {
        reach = lerp(start, reachOf(flight.to), eased(flight.progress));
      } else {
        const wanted = reachOf(useJourney.getState().focus) + pull.amount * PULL_REACH;
        reach += (wanted - reach) * FOLLOW;
      }
      draw();
    });
  }, []);

  return (
    <div className="chrome type-ui scene-track">
      <nav aria-label={frame.scenes} className="min-w-0 grow">
        <ol ref={list} className="scene-track-list">
          {JOURNEY.map((id, step) => (
            <li key={id} className="scene-track-step" data-current={step === index} data-sound-step={step}>
              <StarLink to={id} aria-current={step === index ? "page" : undefined} className="scene-track-link">
                <span className="scene-track-line">
                  <span data-fill="" />
                </span>
                <span className="scene-track-name" data-spoken="">{star(id).section}</span>
              </StarLink>
            </li>
          ))}
        </ol>
      </nav>
      <button
        type="button"
        id="map-button"
        aria-expanded={mapOpen}
        aria-keyshortcuts="M"
        onClick={() => useMap.getState().toggle()}
        className="link min-h-11 shrink-0"
      >
        <span data-spoken="">{mapOpen ? map.close : map.open}</span>
      </button>
    </div>
  );
}
