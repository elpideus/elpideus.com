"use client";

/**
 * The year in the corner: when the light on screen left its star.
 *
 * It is the only number on the site that moves, and it only moves while the camera
 * does, from the year of one star to the year of the next.
 */

import { LightReadout, type LightWriter } from "@/components/ui/LightReadout";
import { YearKind } from "@/lib/content/starlight";
import { subscribeFlight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { clamp, lerp } from "@/lib/three/math";

import { departures } from "./departures";

/** The year rolls while the sky does, and holds still for the turn and the arrival. */
const ROLLS_FROM = 0.1;
const ROLLS_TO = 0.92;
/** How quickly the figures finish on their own when a flight ends early, as a share per frame. */
const SETTLE = 0.12;

function rolled(progress: number): number {
  const t = clamp((progress - ROLLS_FROM) / (ROLLS_TO - ROLLS_FROM), 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function followFlights(writer: LightWriter): () => void {
  const departed = departures();
  let value = 0;
  const rest = () => {
    const { focus } = useJourney.getState();
    value = writer.stand(focus).year;
    writer.rest(focus);
  };

  rest();
  let from = 0;
  let fromKind = YearKind.Exact;
  return subscribeFlight((flight) => {
    if (!flight.active) {
      const { year, kind } = writer.stand(useJourney.getState().focus);
      const left = year - value;
      if (Math.abs(left) < 1) {
        rest();
        return;
      }
      value += left * SETTLE;
      writer.roll(value, kind);
      return;
    }
    if (departed(flight)) {
      from = value;
      fromKind = writer.said;
    }
    const to = writer.stand(flight.to);
    const t = rolled(flight.progress);
    if (t >= 1) {
      value = to.year;
      writer.rest(flight.to);
      return;
    }
    value = lerp(from, to.year, t);
    writer.roll(value, t < 0.5 ? fromKind : to.kind);
  });
}

export function YearReadout() {
  return (
    <LightReadout
      className="chrome type-ui year-readout"
      lightClassName="text-[#c4c0b9]"
      drive={followFlights}
    />
  );
}
