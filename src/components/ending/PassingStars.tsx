"use client";

/**
 * The names of the last five stars, while the camera falls past them: "Vega, 2052".
 *
 * A star comes into the frame from behind the lens and is at first far too large to
 * stand beside, so its name waits until there is room, and then keeps to it all the
 * way down to a point of light. Later stars have the right of way, because an older
 * one has been read already.
 */

import { useEffect, useRef } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { PASSING } from "@/lib/content/ending";
import { readAnchor, type ScreenAnchor } from "@/lib/state/anchors";
import { FINALE_PASSES, finale, subscribeFinale } from "@/lib/state/finale";
import { clamp } from "@/lib/three/math";

import { light } from "./exposure";

/** Nearest the camera first, which is the order they are placed in. */
const PASSED = FINALE_PASSES.filter(({ at }) => at >= PASSING.from).reverse();

/** Largest a disc may be and still have its name beside it, as a share of the short side. */
const LARGEST = 0.24;
/** From the edge of the disc to the name and the dark around it, and from there to the window. */
const AIR = 6;
const EDGE = 20;
/** Seconds for a name to come up, to give way, and for all of them to go at the end. */
const RISE = 0.45;
const YIELD = 0.25;
const LAST = 0.7;

/** Where a name stands from its star, in order of preference. */
enum Side {
  Right = "right",
  Left = "left",
  Below = "below",
  Above = "above",
}
const SIDES = Object.values(Side);

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface Name {
  readonly element: HTMLElement;
  readonly star: string;
  readonly at: number;
  width: number;
  height: number;
  side: Side | null;
  lit: number;
}

function beside(side: Side, star: ScreenAnchor, { width, height }: Name): Box {
  const reach = star.radius + AIR;
  const box = { width, height };
  switch (side) {
    case Side.Right:
      return { ...box, x: star.x + reach, y: star.y - height / 2 };
    case Side.Left:
      return { ...box, x: star.x - reach - width, y: star.y - height / 2 };
    case Side.Below:
      return { ...box, x: star.x - width / 2, y: star.y + reach };
    case Side.Above:
      return { ...box, x: star.x - width / 2, y: star.y - reach - height };
  }
}

function fits(box: Box, taken: readonly Box[]): boolean {
  if (box.x < EDGE || box.x + box.width > window.innerWidth - EDGE) return false;
  if (box.y < EDGE || box.y + box.height > window.innerHeight - EDGE) return false;
  return taken.every(
    (other) =>
      box.x + box.width < other.x ||
      other.x + other.width < box.x ||
      box.y + box.height < other.y ||
      other.y + other.height < box.y,
  );
}

function discOf({ x, y, radius }: ScreenAnchor): Box {
  return { x: x - radius, y: y - radius, width: radius * 2, height: radius * 2 };
}

/** Puts every name where it belongs at this moment. `delta` is in seconds. */
function place(names: readonly Name[], elapsed: number, delta: number): void {
  const largest = Math.min(window.innerWidth, window.innerHeight) * LARGEST;
  const leaving = clamp((PASSING.to - elapsed) / LAST, 0, 1);
  const passed = names.filter((name) => elapsed >= name.at);
  const stars = new Map(passed.map((name) => [name, readAnchor(name.star)] as const));
  const taken: Box[] = [];

  for (const name of names) {
    const star = stars.get(name);
    let box: Box | null = null;
    if (star?.visible && star.radius <= largest && leaving > 0) {
      const discs = passed
        .filter((other) => other !== name)
        .flatMap((other) => {
          const anchor = stars.get(other);
          return anchor?.visible ? [discOf(anchor)] : [];
        });
      const clear = [...taken, ...discs];
      const stands = (side: Side) => fits(beside(side, star, name), clear);
      // It may change sides only in the dark, where nobody sees it jump.
      if (name.side === null || (name.lit === 0 && !stands(name.side))) {
        name.side = SIDES.find(stands) ?? null;
      }
      if (name.side !== null && stands(name.side)) box = beside(name.side, star, name);
      const at = box ?? (name.side === null ? null : beside(name.side, star, name));
      if (at) {
        name.element.style.transform = `translate3d(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px, 0)`;
      }
    }
    if (box) taken.push(box);
    name.lit = clamp(name.lit + (box ? delta / RISE : -delta / YIELD), 0, 1);
    light(name.element, name.lit * leaving);
  }
}

export function PassingStars({ now }: { readonly now: Date }) {
  const copy = useCopy();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const names = [...root.current.children].flatMap((element, i): Name[] => {
      if (!(element instanceof HTMLElement)) return [];
      return [{ element, ...PASSED[i], width: 0, height: 0, side: null, lit: 0 }];
    });
    let before = 0;
    let dark = false;
    /** Ready for the next time, whether this one was watched to the end or not. */
    const clear = () => {
      if (dark) return;
      dark = true;
      for (const name of names) {
        name.side = null;
        name.lit = 0;
        light(name.element, 0);
      }
    };
    clear();
    return subscribeFinale(() => {
      const { elapsed } = finale;
      const delta = clamp(elapsed - before, 0, 0.1);
      before = elapsed;
      if (elapsed < PASSING.from || elapsed > PASSING.to) {
        clear();
        return;
      }
      if (dark) {
        dark = false;
        // Measured once per ending: the type may have loaded since the last one.
        for (const name of names) {
          name.width = name.element.offsetWidth;
          name.height = name.element.offsetHeight;
        }
      }
      place(names, elapsed, delta);
    });
    // Another language is other names, which have to be measured again.
  }, [copy]);

  return (
    <div ref={root} aria-hidden="true">
      {PASSED.map(({ star }) => (
        <p key={star} className="passing-star">
          {copy.star(star).star}, {copy.light.arrives(star, now)}
        </p>
      ))}
    </div>
  );
}
