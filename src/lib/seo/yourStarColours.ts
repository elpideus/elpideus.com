/**
 * The colours of a visitor's star, for everything that is not the sky itself: they are
 * the accent of the page around it. They are what the sky draws that kind of star with
 * (`guestLook` in `lib/three/guest.ts`), read from the same tables.
 */

import { OrbitalLook } from "@/lib/content/orbitals";
import type { YourStar } from "@/lib/content/yourStars";
import { StarId } from "@/lib/graph/types";
import { COMPANION_LOOKS, STAR_LOOKS, type StarLook } from "@/lib/three/starLooks";

export type StarColours = Pick<StarLook, "deep" | "mid" | "hot" | "corona">;

type ClassKey = `${YourStar["spectralClass"]}`;

const COLOURS: Record<ClassKey, StarColours> = {
  B: STAR_LOOKS[StarId.Rigel],
  A: STAR_LOOKS[StarId.Sirius],
  F: STAR_LOOKS[StarId.Canopus],
  G: COMPANION_LOOKS[OrbitalLook.SunLike] ?? STAR_LOOKS[StarId.Canopus],
  K: STAR_LOOKS[StarId.Aldebaran],
  M: STAR_LOOKS[StarId.Proxima],
};

export function starColours(star: YourStar): StarColours {
  return COLOURS[star.spectralClass];
}
