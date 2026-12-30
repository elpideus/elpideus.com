/**
 * What each star of the ending sounds like as the camera falls past it.
 *
 * `FINALE_PASSES` says when the camera is beside a star. It is not in the frame yet
 * at that moment: it comes in from behind the lens a little later, and that is what
 * the eye takes for the pass. So that is where the sound is loudest, and what comes
 * before it is something large on its way from behind.
 *
 * They get louder towards the opening chord and stay well under it.
 */

import { StarId } from "@/lib/graph/types";
import { FINALE_PASSES } from "@/lib/state/finale";

import { decibelsToGain } from "./loudness";

/** In the order of the takes of `Cue.Pass`, which is the order they are passed in. */
const HEARD: readonly {
  readonly star: StarId;
  /** Seconds from beside the camera until it sweeps into the frame, the same in both builds. */
  readonly enters: number;
  readonly decibels: number;
}[] = [
  { star: StarId.Proxima, enters: 0.75, decibels: -4.5 },
  { star: StarId.Aldebaran, enters: 0.68, decibels: -4 },
  { star: StarId.Antares, enters: 0.65, decibels: -2.5 },
  { star: StarId.Rigel, enters: 0.28, decibels: -2.5 },
  { star: StarId.Betelgeuse, enters: 0.24, decibels: -1 },
  { star: StarId.Polaris, enters: 0.16, decibels: 0 },
  { star: StarId.Vega, enters: 0.15, decibels: 0.5 },
  { star: StarId.Sirius, enters: 0.3, decibels: 1 },
];

export interface Pass {
  readonly star: StarId;
  /** Seconds into the ending at which it is loudest. */
  readonly at: number;
  /** Extra level on top of the cue's own. */
  readonly level: number;
}

export const PASSES: readonly Pass[] = HEARD.map(({ star, enters, decibels }) => ({
  star,
  at: (FINALE_PASSES.find((pass) => pass.star === star)?.at ?? 0) + enters,
  level: decibelsToGain(decibels),
}));
