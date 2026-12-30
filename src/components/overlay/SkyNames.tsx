"use client";

/**
 * What is under the pointer in the sky: a thin ring exactly as large as the thing
 * itself, and its name.
 *
 * Projects, planets, companion stars and the thousands of real stars behind them all
 * answer the same way. The name of a thing nobody can fly to is only a name.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import type { Copy } from "@/lib/content/copy";
import { ORBITALS, type OrbitalId } from "@/lib/content/orbitals";
import { STARS } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { readAnchor, subscribeAnchors } from "@/lib/state/anchors";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { useOrbitalHover } from "@/lib/state/orbitalHover";
import { readSkyHover, subscribeSkyHover } from "@/lib/state/sky";
import { clamp } from "@/lib/three/math";
import { Words, shotOf } from "@/lib/three/shots";

import { hasStill, stillPlace } from "./ProjectStills";

/** Air between the disc and the ring, and the least a ring measures. */
const RING_AIR = 7;
const RING_LEAST = 11;
/** From the ring to the name, and from the name to the edge of the window. */
const NAME_AIR = 12;
const EDGE = 40;
/** The height of the frame along the top and the bottom, which names stay out of. */
const CEILING = 84;
const FLOOR = 76;
/** Names stay out of the half that is being read: how much of the frame is left to the sky. */
const NAME_LIMIT = 0.485;
/** How far a name may be moved down from under a star that something small stands in front of. */
const DROPS = [0, 24, 48];
/** Everything in the sky with a disc that a name could be written across. */
const DISCS = [
  ...STARS.map((star) => star.id),
  ...ORBITALS.filter((orbital) => orbital.kind !== "disc").map((orbital) => orbital.id),
];

/** What the ring is drawn around. */
enum Shape {
  /** Something with an anchor of its own. */
  Body = "body",
  /** One of the background stars, which are points. */
  Point = "point",
  /** A disc of dust around a star. It has no edge to draw a ring on. */
  Dust = "dust",
}

interface Subject {
  readonly shape: Shape;
  /** The anchor to find it by, except for a point, which has none. */
  readonly key: string;
  /** Asked for when it is drawn, so that it is always in the language being spoken. */
  readonly called: (copy: Copy) => { readonly name: string; readonly line?: string };
}

function starCalled(id: StarId): Subject["called"] {
  return (copy) => {
    const { section, star } = copy.star(id);
    return { name: section, line: `${star}, ${copy.light.distance(id)}` };
  };
}

function companionCalled(id: OrbitalId): Subject["called"] {
  return (copy) => {
    const { name, tagline } = copy.companion(id);
    return { name, line: tagline };
  };
}

/** The stars behind are called what the catalogues call them. */
function pointCalled(): Subject["called"] {
  const { name } = readSkyHover();
  return () => ({ name });
}

function useSubject(): Subject | null {
  const hovered = useJourney((state) => state.hovered);
  const body = useOrbitalHover((state) => state.hovered);
  const sky = useSyncExternalStore(
    subscribeSkyHover,
    () => readSkyHover().key,
    () => "",
  );

  if (hovered) return { shape: Shape.Body, key: hovered, called: starCalled(hovered) };
  const orbital = body ? ORBITALS.find((candidate) => candidate.id === body) : undefined;
  if (orbital) {
    const shape = orbital.kind === "disc" ? Shape.Dust : Shape.Body;
    const key = shape === Shape.Dust ? orbital.star : orbital.id;
    return { shape, key, called: companionCalled(orbital.id) };
  }
  if (sky) return { shape: Shape.Point, key: sky, called: pointCalled() };
  return null;
}

interface Place {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

function placeOf({ shape, key }: Pick<Subject, "shape" | "key">): Place | undefined {
  return shape === Shape.Point ? { ...readSkyHover(), radius: 0 } : readAnchor(key);
}

/** The disc that this project crosses its star as, if it has a picture to do it with. */
function pictureOf(key: string): Place | undefined {
  if (useJourney.getState().focus !== StarId.Betelgeuse || useMap.getState().open) return undefined;
  return hasStill(key) ? stillPlace() : undefined;
}

interface Size {
  readonly width: number;
  readonly height: number;
}

interface Spot {
  readonly x: number;
  readonly y: number;
}

/** The part of the frame a name may stand in. A thing among the words has its name there too. */
function roomFor({ x }: Place): { left: number; right: number } {
  const { innerWidth } = window;
  const { words } = shotOf(useJourney.getState().focus);
  const inSky = words === Words.Left ? x > innerWidth / 2 : x < innerWidth / 2;
  const whole = { left: EDGE, right: innerWidth - EDGE };
  if (words === Words.Across || !inSky) return whole;
  return words === Words.Left
    ? { ...whole, left: innerWidth * (1 - NAME_LIMIT) + EDGE }
    : { ...whole, right: innerWidth * NAME_LIMIT - EDGE };
}

/**
 * Where a name could go, best first: under the thing itself, over it, or under the star
 * in view. The name of a project whose picture is crossing that star is the caption of the
 * picture, so it only goes under the disc.
 */
function spotsFor(key: string, own: Place, { width, height }: Size): Spot[] {
  const { left, right } = roomFor(own);
  const centred = (middle: number) => Math.max(Math.min(middle - width / 2, right - width), left);
  const reach = (radius: number) => Math.max(radius + RING_AIR, RING_LEAST) + NAME_AIR;
  const under = (star: Place, middle: number) =>
    DROPS.map((drop) => ({ x: centred(middle), y: star.y + reach(star.radius) + drop }));

  const picture = pictureOf(key);
  if (picture) return under(picture, picture.x);
  const x = centred(own.x);
  const beside = [
    { x, y: own.y + reach(own.radius) },
    { x, y: own.y - reach(own.radius) - height },
  ];
  const star = readAnchor(useJourney.getState().focus);
  return star ? [...beside, ...under(star, own.x), ...under(star, star.x)] : beside;
}

/** Pixels by which a name set there would run into the frame or across another disc. */
function trouble({ x, y }: Spot, { width, height }: Size): number {
  let worst = Math.max(CEILING - y, y + height - (window.innerHeight - FLOOR), 0) * 4;
  for (const id of DISCS) {
    const disc = readAnchor(id);
    if (!disc?.visible) continue;
    const dx = clamp(disc.x, x, x + width) - disc.x;
    const dy = clamp(disc.y, y, y + height) - disc.y;
    const rim = clamp(disc.radius * 0.25, 2, 10);
    worst = Math.max(worst, disc.radius + rim - Math.hypot(dx, dy));
  }
  return worst;
}

/** The first spot that is free, or the one with the least in its way. */
function choose(spots: readonly Spot[], size: Size): number {
  const troubles = spots.map((spot) => trouble(spot, size));
  return troubles.indexOf(Math.min(...troubles));
}

export function SkyNames() {
  const copy = useCopy();
  const subject = useSubject();
  const mapOpen = useMap((state) => state.open);
  const ring = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);

  // The last thing pointed at stays until it has faded, so a name never empties first.
  const [shown, setShown] = useState<Subject | null>(null);
  if (subject && (subject.key !== shown?.key || subject.shape !== shown.shape)) setShown(subject);
  const shape = shown?.shape;
  const key = shown?.key;
  const words = shown?.called(copy);

  useEffect(() => {
    if (key === undefined || shape === undefined) return;
    let size: Size | null = null;
    let pad = 0;
    let ringed = -1;
    // Decided once: a name that changed sides while its star drifts would be a nuisance.
    let chosen = -1;
    return subscribeAnchors(() => {
      if (!ring.current || !name.current) return;
      if (!size && name.current.offsetWidth > 0) {
        const { paddingLeft, paddingTop } = getComputedStyle(name.current);
        pad = parseFloat(paddingLeft);
        size = {
          width: name.current.offsetWidth - pad * 2,
          height: name.current.offsetHeight - parseFloat(paddingTop) * 2,
        };
      }
      const at = placeOf({ shape, key });
      if (!at) return;
      const radius = Math.max(at.radius + RING_AIR, RING_LEAST);
      if (Math.abs(radius - ringed) > 0.4) {
        ringed = radius;
        ring.current.style.width = ring.current.style.height = `${(radius * 2).toFixed(1)}px`;
      }
      ring.current.style.transform = `translate3d(${(at.x - radius).toFixed(2)}px, ${(at.y - radius).toFixed(2)}px, 0)`;

      // Not on the map, where the names are links of their own.
      if (!size) return;
      const spots = spotsFor(key, at, size);
      if (chosen < 0) chosen = choose(spots, size);
      const { x, y } = spots[Math.min(chosen, spots.length - 1)];
      name.current.style.transform = `translate3d(${(x - pad).toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
    // Measured again in another language: the same name is not as wide there.
  }, [shape, key, copy]);

  const lit = subject !== null;
  return (
    <div aria-hidden="true" className="sky-names" data-lit={lit}>
      <div ref={ring} className="sky-ring" hidden={shape === Shape.Dust} />
      <div ref={name} className="sky-name" hidden={mapOpen}>
        <span className="block text-[0.9375rem] leading-snug font-medium">{words?.name}</span>
        {words?.line ? (
          <small className="block text-[0.875rem] leading-snug">{words.line}</small>
        ) : null}
      </div>
    </div>
  );
}
