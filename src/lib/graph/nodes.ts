/**
 * The map itself: every star, where it sits and how the stars connect.
 *
 * Positions are hand authored rather than generated. Seen from above, the
 * section stars draw one long zigzag along -Z, and that drawing is the map view.
 * They stand hundreds of radii apart on purpose: from any one of them the next
 * is a point of light, and the flight is what turns it into a place. Every bend
 * is sharp enough that the camera has to turn and face where it is going.
 *
 * A satellite is written as its parent plus an offset. The offset is read in the
 * frame of a visitor arriving at the parent: x to the right, y up, z towards
 * them. That is what keeps all the projects in view around Betelgeuse whichever
 * way the camera came in.
 *
 * What a star is called and what stands there is in `lib/content`, once per language.
 */

import {
  LinkKind,
  PanelKind,
  StarClass,
  StarDepth,
  StarId,
  type StarLink,
  type StarNode,
  type Vec3,
} from "./types";

/** Order the scroll journey walks. Depth one only, by design. */
export const JOURNEY: readonly StarId[] = [
  StarId.Sirius,
  StarId.Vega,
  StarId.Polaris,
  StarId.Betelgeuse,
  StarId.Rigel,
  StarId.Antares,
  StarId.Aldebaran,
  StarId.Proxima,
  StarId.Canopus,
] as const;

const BETELGEUSE: Vec3 = [-190, 40, -1330];

function besideBetelgeuse(x: number, y: number, z: number): Vec3 {
  return [BETELGEUSE[0] + x, BETELGEUSE[1] + y, BETELGEUSE[2] + z];
}

export const STARS: readonly StarNode[] = [
  {
    id: StarId.Sirius,
    depth: StarDepth.Primary,
    kind: StarClass.Anchor,
    panel: PanelKind.Origin,
    position: [0, 0, 0],
    radius: 1.0,
    color: "#cfe0ff",
  },
  {
    id: StarId.Vega,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.About,
    position: [-620, 90, -380],
    radius: 1.0,
    color: "#cddcff",
  },
  {
    id: StarId.Polaris,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.Journey,
    position: [-820, -60, -960],
    radius: 1.15,
    color: "#ffedd2",
  },
  {
    id: StarId.Betelgeuse,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.Projects,
    position: BETELGEUSE,
    radius: 2.0,
    color: "#ff9a5c",
  },
  {
    id: StarId.Rigel,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.Studio,
    position: [200, -110, -1880],
    radius: 1.5,
    color: "#a9c4ff",
  },
  {
    id: StarId.Antares,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.Toolkit,
    position: [-420, 70, -2230],
    radius: 2.2,
    color: "#ff7f50",
  },
  {
    id: StarId.Aldebaran,
    depth: StarDepth.Primary,
    kind: StarClass.Sequence,
    panel: PanelKind.Passions,
    position: [-680, -40, -2790],
    radius: 1.5,
    color: "#ffb069",
  },
  {
    id: StarId.Proxima,
    depth: StarDepth.Primary,
    kind: StarClass.Dormant,
    panel: PanelKind.Blog,
    position: [-40, 110, -3060],
    radius: 0.5,
    color: "#ff8a66",
  },
  {
    id: StarId.Canopus,
    depth: StarDepth.Primary,
    kind: StarClass.Beacon,
    panel: PanelKind.Contact,
    position: [340, 0, -3560],
    radius: 1.25,
    color: "#fff1d8",
  },

  // Satellites of Betelgeuse: one star per project, strongest work first. Their
  // sizes follow the logarithm of the real ones, from Bellatrix at six suns across
  // to Deneb at two hundred, which keeps the order true and all of them in view.
  {
    id: StarId.Bellatrix,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(2.09, 1.49, 2.5),
    radius: 0.16,
    color: "#bcd2ff",
    parent: StarId.Betelgeuse,
    ref: "orither",
  },
  {
    id: StarId.Saiph,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(1.02, 3.46, -1.0),
    radius: 0.215,
    color: "#b8ceff",
    parent: StarId.Betelgeuse,
    ref: "greenlit",
  },
  {
    id: StarId.Alnitak,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(-1.33, 2.52, 1.5),
    radius: 0.205,
    color: "#b4cbff",
    parent: StarId.Betelgeuse,
    ref: "demido-studio",
  },
  {
    id: StarId.Alnilam,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(-4.16, 1.96, -3.0),
    radius: 0.24,
    color: "#b8cdff",
    parent: StarId.Betelgeuse,
    ref: "agrisense",
  },
  {
    id: StarId.Mintaka,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(-2.48, -0.65, 2.0),
    radius: 0.195,
    color: "#c0d4ff",
    parent: StarId.Betelgeuse,
    ref: "lispizzicusi",
  },
  {
    id: StarId.Deneb,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(-2.61, -3.3, -2.0),
    radius: 0.31,
    color: "#dfe8ff",
    parent: StarId.Betelgeuse,
    ref: "televault",
  },
  {
    id: StarId.Spica,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(0.42, -3.31, 0.5),
    radius: 0.165,
    color: "#b6ccff",
    parent: StarId.Betelgeuse,
    ref: "peakplay",
  },
  {
    id: StarId.Arcturus,
    depth: StarDepth.Satellite,
    kind: StarClass.Satellite,
    panel: PanelKind.Project,
    position: besideBetelgeuse(2.94, -2.49, -2.5),
    radius: 0.22,
    color: "#ffc68c",
    parent: StarId.Betelgeuse,
    ref: "breakout-schematics",
  },
] as const;

/** Fast lookup by id. */
export const STAR_BY_ID: ReadonlyMap<StarId, StarNode> = new Map(
  STARS.map((star) => [star.id, star]),
);

export function getStar(id: StarId): StarNode {
  const star = STAR_BY_ID.get(id);
  if (!star) throw new Error(`Unknown star: ${id}`);
  return star;
}

/** Satellites of a given parent, in declaration order. */
export function satellitesOf(parent: StarId): readonly StarNode[] {
  return STARS.filter((star) => star.parent === parent);
}

/**
 * Edges of the constellation. The spine follows the journey order, branches
 * connect satellites to their parent and whispers add a few faint cross links
 * so the map reads as a web rather than a chain.
 */
export const LINKS: readonly StarLink[] = [
  ...JOURNEY.slice(0, -1).map((from, index) => ({
    from,
    to: JOURNEY[index + 1],
    kind: LinkKind.Spine,
  })),
  ...satellitesOf(StarId.Betelgeuse).map((satellite) => ({
    from: StarId.Betelgeuse,
    to: satellite.id,
    kind: LinkKind.Branch,
  })),
  { from: StarId.Sirius, to: StarId.Canopus, kind: LinkKind.Whisper },
  { from: StarId.Vega, to: StarId.Betelgeuse, kind: LinkKind.Whisper },
  { from: StarId.Polaris, to: StarId.Antares, kind: LinkKind.Whisper },
  { from: StarId.Rigel, to: StarId.Aldebaran, kind: LinkKind.Whisper },
  { from: StarId.Aldebaran, to: StarId.Proxima, kind: LinkKind.Whisper },
  { from: StarId.Antares, to: StarId.Canopus, kind: LinkKind.Whisper },
] as const;

/** Index of a star inside the scroll journey, or -1 for satellites. */
export function journeyIndexOf(id: StarId): number {
  return JOURNEY.indexOf(id);
}

/**
 * Fragments from before every star had an address of its own (`#about`, `#televault`).
 * Links like that are still out there, so they are still understood, in English only.
 */
const STAR_BY_FRAGMENT: ReadonlyMap<string, StarId> = new Map([
  ["origin", StarId.Sirius],
  ["about", StarId.Vega],
  ["trajectory", StarId.Polaris],
  ["projects", StarId.Betelgeuse],
  ["studio", StarId.Rigel],
  ["toolkit", StarId.Antares],
  ["passions", StarId.Aldebaran],
  ["journal", StarId.Proxima],
  ["contact", StarId.Canopus],
  ...STARS.flatMap((star) => (star.ref ? [[star.ref, star.id] as const] : [])),
]);

/** The star an old fragment points at, if it points at one. */
export function starFromFragment(fragment: string): StarId | null {
  return STAR_BY_FRAGMENT.get(fragment.replace(/^#/, "").toLowerCase()) ?? null;
}

/** The satellite that holds a given payload key, e.g. a project slug. */
export function starByRef(ref: string): StarNode | null {
  return STARS.find((star) => star.ref === ref) ?? null;
}
