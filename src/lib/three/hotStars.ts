/**
 * The look of a hot star, worked out from what is known about it.
 *
 * Seven of the eight projects are blue stars, and painted by hand they came out
 * as seven copies. Really they differ a great deal: Deneb is thirty five times
 * the size of Bellatrix and less than half as hot, Spica turns seven times faster
 * than Saiph, Alnilam loses some two hundred times more gas than Bellatrix. So a
 * star is described here by five measured numbers and every visible difference
 * follows from them. The figures are rounded from the literature, which for stars like
 * these does not agree to better than a tenth.
 */

import { Color, SRGBColorSpace } from "three";

import { clamp, lerp } from "./math";
import type { StarLook } from "./starLooks";

export interface HotStarFacts {
  /** Surface temperature. */
  readonly kelvin: number;
  /** Radius and mass, in suns. */
  readonly radii: number;
  readonly masses: number;
  /** Speed of the surface at the equator, kilometres per second. */
  readonly equator: number;
  /** Gas blown away, as a power of ten of solar masses per year. */
  readonly wind: number;
}

/** A surface temperature and what it looks like: deep, mid, hot, corona. */
interface Tint {
  readonly kelvin: number;
  readonly deep: Color;
  readonly mid: Color;
  readonly hot: Color;
  readonly corona: Color;
}

function tint(kelvin: number, deep: string, mid: string, hot: string, corona: string): Tint {
  return { kelvin, deep: new Color(deep), mid: new Color(mid), hot: new Color(hot), corona: new Color(corona) };
}

/**
 * A black body's own colours, in order and none left out, but further apart than
 * they are: past twenty thousand degrees the eye can no longer tell, and here it
 * has to.
 */
const TINTS: readonly Tint[] = [
  tint(8000, "#a5b8e6", "#dbe4ff", "#fffdf8", "#d5def6"),
  tint(12000, "#8fb2f4", "#c0d6ff", "#f4f9ff", "#abc6ff"),
  tint(22000, "#5f9af6", "#97c1ff", "#ecf6ff", "#7fb0ff"),
  tint(26000, "#4f7ff4", "#86abff", "#e8f0ff", "#7096ff"),
  tint(30000, "#4369f2", "#7b9aff", "#e6edff", "#6885ff"),
];

/** What a star of a few suns has as pressure scale, which sets the size of a cell. */
const CALM_SCALE = 16000;
/** Solar masses per year from which a wind shows at all, and the strongest here. */
const WEAK_WIND = -8;
const STRONG_WIND = -5.7;
/** Escape from the Sun's surface, over the square root of two, in the same unit. */
const SUN_BREAKUP = 437;

const mixed = new Color();
const own = new Color();

/** How bright a colour is to the eye, which is mostly how much green is in it. */
const brightness = ({ r, g, b }: Color): number => r * 0.2126 + g * 0.7152 + b * 0.0722;

function between(kelvin: number, part: "deep" | "mid" | "hot" | "corona"): string {
  const above = TINTS.findIndex((entry) => entry.kelvin >= kelvin);
  if (above <= 0) return `#${TINTS[above === 0 ? 0 : TINTS.length - 1][part].getHexString(SRGBColorSpace)}`;
  const [low, high] = [TINTS[above - 1], TINTS[above]];
  const share = (kelvin - low.kelvin) / (high.kelvin - low.kelvin);
  return `#${mixed.copy(low[part]).lerp(high[part], share).getHexString(SRGBColorSpace)}`;
}

/** Dresses a star by its numbers. `base` says how anything this hot behaves. */
export function hotStar(base: StarLook, facts: HotStarFacts): StarLook {
  const { kelvin, radii, masses, equator, wind } = facts;
  // The hotter and looser a star, the higher its gas is thrown and the larger its cells.
  const cells = clamp(Math.pow((kelvin * radii) / masses / CALM_SCALE, -0.55), 0.3, 1);
  const blown = clamp((wind - WEAK_WIND) / (STRONG_WIND - WEAK_WIND), 0, 1);
  const turns = equator / radii;
  const strain = equator / (SUN_BREAKUP * Math.sqrt(masses / radii));

  return {
    ...base,
    // Exposed for its own colour: what shows the grain of a blue star burns out a white one.
    gain: base.gain * Math.pow(brightness(own.set(base.mid)) / brightness(mixed.set(between(kelvin, "mid"))), 0.8),
    grain: lerp(3.6, 2.7, clamp((kelvin - 9000) / 18000, 0, 1)),
    deep: between(kelvin, "deep"),
    mid: between(kelvin, "mid"),
    hot: between(kelvin, "hot"),
    corona: between(kelvin, "corona"),
    plumes: Math.round(32 * cells),
    granules: lerp(1.9, 3.3, cells),
    drift: lerp(0.3, 0.1, cells),
    coronaGain: lerp(0.3, 1.55, blown),
    extent: lerp(0.5, 1.8, blown),
    // Rays that leave a star turning fast are left behind by it.
    twist: clamp(0.04 + turns * 0.03, 0, 0.8),
    threads: lerp(1.35, 0.85, blown),
    oblate: 2 * strain * strain,
    spin: 0.003 + turns * 0.0022,
  };
}
