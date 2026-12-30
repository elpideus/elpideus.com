"use client";

/**
 * The year at the top: when the light on screen left its star.
 *
 * Between two scenes it follows the finger like the flight does. It stops where the
 * finger stops and rolls back when the finger does, so a year can be held in the hand.
 */

import { LightReadout, type LightWriter } from "@/components/ui/LightReadout";
import { flight, subscribeFlight } from "@/lib/state/flight";
import { clamp, lerp } from "@/lib/three/math";

/** The same at both ends, because a finger goes both ways and has to find the same years. */
const ROLLS_FROM = 0.08;
const ROLLS_TO = 0.92;

function rolled(progress: number): number {
  const t = clamp((progress - ROLLS_FROM) / (ROLLS_TO - ROLLS_FROM), 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function followFinger(writer: LightWriter): () => void {
  const roll = () => {
    // Not `active`: held still between two stars, the camera is on neither of them.
    const t = flight.from === flight.to ? 1 : rolled(flight.progress);
    if (t >= 1) {
      writer.rest(flight.to);
      return;
    }
    if (t <= 0) {
      writer.rest(flight.from);
      return;
    }
    const from = writer.stand(flight.from);
    const to = writer.stand(flight.to);
    writer.roll(lerp(from.year, to.year, t), t < 0.5 ? from.kind : to.kind);
  };
  roll();
  return subscribeFlight(roll);
}

export function Year() {
  return (
    <LightReadout className="hand-year type-ui" lightClassName="hand-year-light" drive={followFinger} />
  );
}
