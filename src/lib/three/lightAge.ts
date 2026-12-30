/**
 * How old the light of a scene is, from 0 for a neighbour to 1 for the far end.
 *
 * Counted by order of magnitude, since that is how the map is spread: from four
 * light-years to two thousand. The grade turns this into a little warmth and a
 * little more scatter, the way an old print differs from a new one.
 */

import { STAR_DISTANCE } from "@/lib/content/starlight";
import type { YourStar } from "@/lib/content/yourStars";
import type { StarId } from "@/lib/graph/types";
import { finale, FinalePhase, useFinale } from "@/lib/state/finale";
import { flight } from "@/lib/state/flight";

import { sceneFrame } from "./frame";
import { clamp, damp, lerp, smootherstep } from "./math";

const NEW = Math.log(9);
const OLD = Math.log(900);

const ageOfYears = (lightYears: number): number =>
  clamp((Math.log(lightYears) - NEW) / (OLD - NEW), 0, 1);

export const ageOfLight = (id: StarId): number => ageOfYears(STAR_DISTANCE[id].lightYears);

/** Age of the light on screen this frame. The whole map at once has no one age. */
export function ageOfScene(before: number, guest: YourStar | null): number {
  let age: number;
  if (guest) age = ageOfYears(guest.lightYears);
  else if (useFinale.getState().phase !== FinalePhase.Idle) age = ageOfLight(finale.passed);
  else {
    const part = smootherstep(0.2, 0.95, flight.progress);
    age = lerp(ageOfLight(flight.from), ageOfLight(flight.to), part);
  }
  return damp(before, age * (1 - sceneFrame.map), 0.01, sceneFrame.delta);
}
