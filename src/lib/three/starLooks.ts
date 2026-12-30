/**
 * What each star is like, as numbers the shader understands.
 *
 * Every one of these is a real star with a known temperature, size and habit,
 * and the numbers follow from those: a hot A star has a tight, even, blue white
 * surface, a red supergiant has a handful of cells the size of planetary orbits
 * and hardly an edge at all. Colours are the star's blackbody carried a little
 * further than the eye would see it, because a screen cannot be as bright as a
 * star and hue has to do part of that work.
 */

import { StarId } from "@/lib/graph/types";
import { OrbitalLook } from "@/lib/content/orbitals";

import { hotStar } from "./hotStars";

export interface StarLook {
  /** Coolest gas, average surface, hottest gas. */
  readonly deep: string;
  readonly mid: string;
  readonly hot: string;
  readonly corona: string;
  /** Exposure of the surface. */
  readonly gain: number;
  /** Convection: how many plumes hold the whole surface up, at most 32. */
  readonly plumes: number;
  /** How narrow the lanes between them are, and how much cooler. */
  readonly seam: number;
  readonly relief: number;
  /** Granulation: how fine, how strong, and how far the gas carries it outwards. */
  readonly granules: number;
  readonly grain: number;
  readonly drift: number;
  /** Large soft weather in the light, belonging to no cell. */
  readonly haze: number;
  /** How fast all of that turns over. */
  readonly churn: number;
  /** Bright magnetic threads, and the share of plumes stopped by a dark spot. */
  readonly plage: number;
  readonly spots: number;
  /** Limb darkening, as a power, and how much sooner blue goes than red. */
  readonly limb: number;
  readonly limbTint: number;
  /** Light left at the very edge before that power, 0 for a black rim. */
  readonly floor: number;
  /** How much of the grain is kept for the middle, where the film flattens it. */
  readonly even: number;
  /** Light a lens spreads over the edge in both directions, as a share of the disc. */
  readonly spill: number;
  /** How ragged and soft the edge is, in radii. */
  readonly fray: number;
  /** Corona brightness and how fine its threads are. */
  readonly coronaGain: number;
  /** How far the corona reaches, 1 being ordinary, and how much its threads curl. */
  readonly extent: number;
  readonly twist: number;
  readonly threads: number;
  readonly glint: number;
  /** Flattening of a fast rotator, 0 for a sphere. */
  readonly oblate: number;
  /** Tilt of the spin axis: towards the camera, then across the frame, in radians. */
  readonly tilt: readonly [towards: number, across: number];
  /** Rotation, radians per second. */
  readonly spin: number;
  /** Flares, as a mean number of seconds between them. */
  readonly flares?: number;
}

/** Blue white star of the B to A kind, which most of the map is. */
const HOT: StarLook = {
  deep: "#5c97f8",
  mid: "#94bbff",
  hot: "#f4f9ff",
  corona: "#9cbcff",
  gain: 4.6,
  plumes: 13,
  seam: 0.75,
  relief: 0.65,
  granules: 4.3,
  grain: 3.2,
  drift: 0.12,
  haze: 0.45,
  churn: 0.02,
  plage: 0.12,
  spots: 0,
  limb: 2.1,
  // Backwards against the cool ones: a hot star's edge is a deeper blue.
  limbTint: -0.24,
  floor: 0.11,
  even: 0.5,
  spill: 0.16,
  fray: 0,
  coronaGain: 0.62,
  extent: 1,
  twist: 0.16,
  threads: 1.15,
  glint: 0.2,
  oblate: 0,
  tilt: [0.35, 0.3],
  spin: 0.012,
};

/** Red supergiant: a few enormous slow plumes and no real surface. */
const SUPERGIANT: StarLook = {
  deep: "#bc4410",
  mid: "#f0742c",
  hot: "#ffcf8c",
  corona: "#ff7a36",
  gain: 1.85,
  plumes: 26,
  seam: 1.1,
  relief: 1.35,
  granules: 1.05,
  grain: 0.55,
  drift: 0.5,
  haze: 0.7,
  churn: 0.009,
  plage: 0,
  spots: 0,
  limb: 1.0,
  limbTint: 0.3,
  floor: 0.028,
  even: 0,
  spill: 0,
  fray: 0.03,
  coronaGain: 0.5,
  extent: 1,
  twist: 0.16,
  threads: 0.6,
  glint: 0.05,
  oblate: 0,
  tilt: [0.2, -0.35],
  spin: 0.003,
};

export const STAR_LOOKS: Record<StarId, StarLook> = {
  // A1, 9940 K. Hard, even, blue white.
  [StarId.Sirius]: { ...HOT, coronaGain: 0.85, glint: 0.3 },
  // A0 turning once in 16 hours: flattened, poles two thousand degrees hotter.
  [StarId.Vega]: {
    ...HOT,
    deep: "#7ea6f6",
    mid: "#aecaff",
    corona: "#b4caff",
    gain: 4.2,
    relief: 0.45,
    oblate: 0.5,
    tilt: [0.62, 0.5],
    spin: 0.05,
    coronaGain: 0.5,
    glint: 0.18,
    grain: 3.0,
  },
  // F7 yellow supergiant and a gently pulsing Cepheid.
  [StarId.Polaris]: {
    ...HOT,
    deep: "#f3bf7a",
    mid: "#ffdfa9",
    hot: "#fff8e8",
    corona: "#ffdcae",
    gain: 3.6,
    plumes: 30,
    seam: 0.9,
    relief: 0.75,
    granules: 2.6,
    grain: 3.4,
    drift: 0.3,
    limb: 2.0,
    limbTint: 0.16,
    spots: 0,
    glint: 0.2,
  },
  // M1, 3600 K, a thousand times the Sun across.
  [StarId.Betelgeuse]: SUPERGIANT,
  // B8 supergiant, 12100 K. The bluest thing on the map.
  [StarId.Rigel]: {
    ...HOT,
    deep: "#3f7cf4",
    mid: "#7cabff",
    hot: "#eaf3ff",
    corona: "#7ea8ff",
    gain: 5.0,
    plumes: 20,
    seam: 0.8,
    relief: 0.9,
    granules: 3.3,
    grain: 3.8,
    plage: 0.2,
    coronaGain: 1.0,
    threads: 0.95,
    glint: 0.26,
  },
  // M1.5, a shade redder and wilder than Betelgeuse.
  [StarId.Antares]: {
    ...SUPERGIANT,
    deep: "#9c2c0a",
    mid: "#e4591e",
    hot: "#ffb468",
    corona: "#ff5c28",
    plumes: 18,
    seam: 1.15,
    relief: 1.35,
    churn: 0.007,
    fray: 0.045,
    coronaGain: 0.6,
    tilt: [0.4, 0.5],
  },
  // K5 giant, 3900 K. Orange, and calmer than the supergiants.
  [StarId.Aldebaran]: {
    ...SUPERGIANT,
    deep: "#cf5a18",
    mid: "#ff9a44",
    hot: "#ffe2ac",
    corona: "#ffa050",
    gain: 2.1,
    plumes: 32,
    seam: 0.95,
    relief: 0.85,
    granules: 1.6,
    grain: 0.75,
    drift: 0.4,
    haze: 0.5,
    churn: 0.014,
    plage: 0.2,
    spots: 0.05,
    limb: 1.0,
    fray: 0.006,
    coronaGain: 0.55,
    threads: 0.85,
    tilt: [0.25, 0.25],
  },
  // M5.5 red dwarf, 2990 K. Dim, spotted, and prone to flares.
  [StarId.Proxima]: {
    ...SUPERGIANT,
    deep: "#8c2008",
    mid: "#d84c20",
    hot: "#ffa868",
    corona: "#ff5a38",
    gain: 1.7,
    plumes: 32,
    seam: 0.9,
    relief: 0.6,
    granules: 2.0,
    grain: 0.85,
    drift: 0.3,
    haze: 0.6,
    churn: 0.03,
    plage: 0.7,
    spots: 0.5,
    limb: 1.0,
    fray: 0,
    coronaGain: 0.62,
    threads: 1.0,
    glint: 0.08,
    spin: 0.018,
    flares: 11,
  },
  // F0 bright giant, 7400 K. White with a little warmth.
  [StarId.Canopus]: {
    ...HOT,
    deep: "#f6c987",
    mid: "#ffe3b0",
    hot: "#fffbf0",
    corona: "#fff0d4",
    gain: 3.7,
    plumes: 20,
    seam: 0.75,
    relief: 0.75,
    granules: 4,
    grain: 3.8,
    drift: 0.2,
    limb: 2.0,
    limbTint: 0.1,
    coronaGain: 0.85,
    glint: 0.3,
  },

  // The projects: Orion's own stars and three that keep them company. The blue
  // ones are told apart by what is true about them, see hotStars.ts.
  [StarId.Bellatrix]: hotStar(HOT, { kelvin: 21800, radii: 5.8, masses: 7.7, equator: 52, wind: -8 }),
  [StarId.Saiph]: hotStar(HOT, { kelvin: 26500, radii: 22, masses: 15.5, equator: 83, wind: -6.05 }),
  [StarId.Alnitak]: hotStar(HOT, { kelvin: 29500, radii: 20, masses: 33, equator: 110, wind: -5.85 }),
  [StarId.Alnilam]: hotStar(HOT, { kelvin: 27000, radii: 42, masses: 40, equator: 65, wind: -5.73 }),
  [StarId.Mintaka]: hotStar(HOT, { kelvin: 29500, radii: 16.5, masses: 24, equator: 130, wind: -6.4 }),
  [StarId.Deneb]: hotStar(HOT, { kelvin: 8500, radii: 203, masses: 19, equator: 20, wind: -6.5 }),
  // Pulled into an egg by its partner as well as by its own spin.
  [StarId.Spica]: {
    ...hotStar(HOT, { kelvin: 25300, radii: 7.5, masses: 11.4, equator: 199, wind: -8 }),
    oblate: 0.42,
  },
  [StarId.Arcturus]: {
    ...SUPERGIANT,
    deep: "#e07020",
    mid: "#ffaa58",
    hot: "#ffe6b4",
    corona: "#ffb268",
    gain: 2.2,
    plumes: 32,
    seam: 0.9,
    relief: 0.8,
    granules: 1.7,
    grain: 0.75,
    drift: 0.35,
    haze: 0.5,
    churn: 0.015,
    spots: 0.05,
    limb: 0.98,
    fray: 0,
  },
};

/** Companion stars, by what they are. All of them are small on screen. */
export const COMPANION_LOOKS: Partial<Record<OrbitalLook, StarLook>> = {
  [OrbitalLook.WhiteDwarf]: { ...HOT, mid: "#dce8ff", corona: "#cfdfff", gain: 5, glint: 0.4 },
  [OrbitalLook.BlueStar]: { ...HOT, mid: "#a4c2ff", glint: 0.16 },
  [OrbitalLook.SunLike]: {
    ...HOT,
    deep: "#eca652",
    mid: "#ffdca6",
    hot: "#fff6e6",
    corona: "#ffe2b8",
    gain: 3.4,
    plumes: 32,
    seam: 0.9,
    relief: 0.5,
    granules: 2.6,
    grain: 3.2,
    drift: 0.25,
    limb: 2.0,
    limbTint: 0.16,
    spots: 0.12,
    plage: 0.3,
    glint: 0.12,
  },
};
