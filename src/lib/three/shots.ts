/**
 * The journey on the desktop as a list of shots: where the star sits in the frame, how
 * large its disc is, and which part of the frame is left to the words.
 *
 * No two scenes in a row are framed alike, so that the film cuts between shots and not
 * between slides. The camera reads the star from here and the overlay the words, and
 * neither can move without the other. Sirius and Canopus are missing on purpose: the
 * first is where the opening's eclipse sits, and the last, where the ending lets go,
 * closes on the frame the film began with.
 *
 * No three.js in here: the overlay reads this too.
 */

import { StarId } from "@/lib/graph/types";

/** The part of the frame the words stand in. */
export enum Words {
  Right = "right",
  Left = "left",
  /** The whole width, over a star that is a horizon. */
  Across = "across",
}

export interface Shot {
  /** The star's centre, as fractions of the frame from the top left. */
  readonly x: number;
  /** Its centre, or the highest point of its edge where it is a horizon. */
  readonly y: number;
  /** Disc radius as a share of the frame's working size. */
  readonly share: number;
  readonly words: Words;
  /** True for a star far too large for the frame, which rises into it from below. */
  readonly horizon?: true;
}

/** Any star without a shot of its own. */
export const PLAIN_SHOT: Shot = { x: 0.3, y: 0.5, share: 0.27, words: Words.Right };

export const SHOTS: Partial<Record<StarId, Shot>> = {
  // Small enough for the whole of its ring.
  [StarId.Vega]: { x: 0.29, y: 0.5, share: 0.2, words: Words.Right },
  // High and near, its companion below it.
  [StarId.Polaris]: { x: 0.2, y: 0.4, share: 0.34, words: Words.Right },
  // Leaves room for eight projects around it.
  [StarId.Betelgeuse]: { x: 0.3, y: 0.5, share: 0.2, words: Words.Right },
  // Higher than its neighbours, or Arcturus would shine from behind the scene track.
  [StarId.Bellatrix]: { x: 0.3, y: 0.38, share: 0.2, words: Words.Right },
  // Far away and brilliant: this scene has pictures of its own.
  [StarId.Rigel]: { x: 0.2, y: 0.42, share: 0.13, words: Words.Right },
  // Seven hundred suns across. From this close it has no sides, only an edge.
  [StarId.Antares]: { x: 0.47, y: 0.68, share: 1.15, words: Words.Across, horizon: true },
  // The other way round, for once, and whole again after a frame with only an edge in it.
  [StarId.Aldebaran]: { x: 0.74, y: 0.5, share: 0.31, words: Words.Left },
  // The nearest and the smallest, alone under the band.
  [StarId.Proxima]: { x: 0.22, y: 0.6, share: 0.11, words: Words.Right },
};

export function shotOf(id: StarId): Shot {
  return SHOTS[id] ?? PLAIN_SHOT;
}

/** Working size of a landscape frame: its height, unless it is nearly square. */
export function landscapeUnit(width: number, height: number): number {
  return Math.min(height, width * 0.6);
}

/** Where the star's centre is from the top, as a fraction of a frame of this size. */
export function centreOf({ y, share, horizon }: Shot, width: number, height: number): number {
  return horizon ? y + (share * landscapeUnit(width, height)) / height : y;
}
