"use client";

/**
 * The map on a phone: the camera pulls back, and nine names stand by their stars.
 *
 * Each name says only what it is and which star it belongs to. The distance the desktop
 * adds would make nine of them wider than the screen has room for. They come up with
 * the camera, not on a clock of their own, and are kept inside the edges whatever the
 * shape of the screen does to the constellation.
 */

import { useEffect, useLayoutEffect, useRef, type MouseEvent } from "react";

import { LanguageChoice } from "@/components/language/LanguageChoice";
import { useCopy } from "@/components/language/LanguageProvider";
import { StarLink, TextLink, flyTo } from "@/components/ui/primitives";
import { followed } from "@/components/your-star/Portfolio";
import { askBirthYear } from "@/components/your-star/view";
import { JOURNEY, getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { yourStarPath } from "@/lib/seo/routes";
import { readAnchor, subscribeAnchors } from "@/lib/state/anchors";
import { useJourney } from "@/lib/state/journey";
import { mapView, useMap } from "@/lib/state/map";
import { clamp } from "@/lib/three/math";

/** Which side of its star a name sits on, so that no name lies on a line of the drawing. */
enum Side {
  Above = "above",
  Below = "below",
  Left = "left",
  Right = "right",
}

/** Upright there is no width to spare, so every name goes to the side with more of it. */
const UPRIGHT: Partial<Record<StarId, Side>> = {
  [StarId.Sirius]: Side.Right,
  [StarId.Vega]: Side.Left,
  [StarId.Polaris]: Side.Left,
  [StarId.Betelgeuse]: Side.Right,
  [StarId.Rigel]: Side.Right,
  [StarId.Antares]: Side.Left,
  [StarId.Aldebaran]: Side.Left,
  [StarId.Proxima]: Side.Right,
  // The topmost, with nothing but sky over it, and Journal close under its right.
  [StarId.Canopus]: Side.Above,
};

const ON_ITS_SIDE: Partial<Record<StarId, Side>> = {
  [StarId.Sirius]: Side.Below,
  [StarId.Vega]: Side.Above,
  [StarId.Polaris]: Side.Above,
  [StarId.Betelgeuse]: Side.Left,
  [StarId.Rigel]: Side.Below,
  [StarId.Antares]: Side.Above,
  [StarId.Aldebaran]: Side.Above,
  [StarId.Proxima]: Side.Left,
  [StarId.Canopus]: Side.Below,
};

/** They come up while the camera brakes. Any earlier and they race across each other. */
const NAMES_FROM = 0.92;
const NAMES_BY = 0.995;
/** From the star to its name, on top of what the star measures. The name has room of its own. */
const GAP = 2;
/** Names stay this far from the sides, and clear of the top line. */
const KEEP = { side: 8, top: 56 } as const;
/** A tap this close to a star meant the star. */
const REACH = 40;

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

interface NameTag {
  readonly id: StarId;
  readonly element: HTMLElement;
  side: Side;
  width: number;
  height: number;
}

/** Top left corner of a name beside a star at `x`, `y`, before the screen has its say. */
function corner(tag: NameTag, x: number, y: number, away: number): readonly [number, number] {
  switch (tag.side) {
    case Side.Left:
      return [x - away - tag.width, y - tag.height / 2];
    case Side.Right:
      return [x + away, y - tag.height / 2];
    case Side.Above:
      return [x - tag.width / 2, y - away - tag.height];
    case Side.Below:
      return [x - tag.width / 2, y + away];
  }
}

/** The star nearest to a tap that hit no name, if it is near enough to have been meant. */
function starAt(x: number, y: number): StarId | null {
  let found: StarId | null = null;
  let closest = REACH;
  for (const id of JOURNEY) {
    const anchor = readAnchor(id);
    if (!anchor) continue;
    const distance = Math.hypot(anchor.x - x, anchor.y - y) - anchor.radius;
    if (distance >= closest) continue;
    closest = distance;
    found = id;
  }
  return found;
}

export function SkyMap() {
  const copy = useCopy();
  const { map } = copy;
  const open = useMap((state) => state.open);
  const focus = useJourney((state) => state.focus);
  const here = getStar(focus).parent ?? focus;
  const root = useRef<HTMLElement>(null);
  /** The screen the names were last measured on. */
  const measured = useRef("");

  // In another language a name is not as wide.
  useLayoutEffect(() => {
    measured.current = "";
  }, [copy]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const tags: NameTag[] = [...element.querySelectorAll<HTMLElement>("[data-star]")].map((name) => ({
      id: name.dataset.star as StarId,
      element: name,
      side: Side.Below,
      width: 0,
      height: 0,
    }));

    /** What is written at the foot, which no name may stand on. It covers only its own width. */
    let foot: readonly DOMRect[] = [];
    /** Sizes and sides hold for as long as the screen and the language do. */
    const fit = () => {
      const shape = `${window.innerWidth}x${window.innerHeight}`;
      if (measured.current === shape) return;
      measured.current = shape;
      const sides = window.innerWidth > window.innerHeight ? ON_ITS_SIDE : UPRIGHT;
      for (const tag of tags) {
        tag.side = sides[tag.id] ?? Side.Below;
        tag.element.dataset.side = tag.side;
        tag.width = tag.element.offsetWidth;
        tag.height = tag.element.offsetHeight;
      }
      foot = [...element.querySelectorAll("[data-foot]")].map((line) => line.getBoundingClientRect());
    };

    /** The lowest a name may begin, given where across the screen it is. */
    const lowest = (tag: NameTag, left: number) =>
      foot.reduce(
        (floor, line) => (line.width > 0 && left < line.right && left + tag.width > line.left ? Math.min(floor, line.top) : floor),
        window.innerHeight - KEEP.side,
      ) - tag.height;

    let lit = -1;
    return subscribeAnchors(() => {
      const next = clamp((mapView.blend - NAMES_FROM) / (NAMES_BY - NAMES_FROM), 0, 1);
      if (next !== lit) {
        const risen = lit <= 0 && next > 0;
        lit = next;
        element.style.opacity = String(next);
        element.style.visibility = next > 0 ? "visible" : "hidden";
        // Into the map by the scene one is in, as soon as there is a name to stand on.
        if (risen && useMap.getState().open) {
          element.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true });
        }
      }
      if (next === 0) return;
      fit();
      for (const tag of tags) {
        const anchor = readAnchor(tag.id);
        if (!anchor) continue;
        const [x, y] = corner(tag, anchor.x, anchor.y, anchor.radius + GAP);
        const left = clamp(x, KEEP.side, window.innerWidth - KEEP.side - tag.width);
        const top = clamp(y, KEEP.top, lowest(tag, left));
        tag.element.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      }
    });
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!open || !element) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        useMap.getState().setOpen(false);
        return;
      }
      const by = STEPS[event.key];
      if (!by) return;
      event.preventDefault();
      const names = [...element.querySelectorAll<HTMLElement>("[data-star]")];
      const at = names.findIndex((name) => name === document.activeElement);
      names[at < 0 ? JOURNEY.indexOf(here) : clamp(at + by, 0, names.length - 1)]?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, here]);

  const onTap = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    const star = starAt(event.clientX, event.clientY);
    if (star) flyTo(star);
  };

  return (
    <section
      ref={root}
      aria-label={map.title}
      inert={!open}
      className="hand-map"
      style={{ opacity: 0, visibility: "hidden" }}
      onClick={onTap}
    >
      <ol>
        {JOURNEY.map((id, step) => {
          const { section, star } = copy.star(id);
          const current = id === here;
          return (
            <li key={id}>
              <StarLink
                to={id}
                data-star={id}
                data-sound-step={step}
                data-current={current}
                aria-current={current ? "location" : undefined}
                className="hand-map-name link"
              >
                <span data-spoken="">{section}</span>
                {current ? <span className="sr-only">, {map.here}</span> : null}
                <small data-spoken="">{star}</small>
              </StarLink>
            </li>
          );
        })}
      </ol>
      <div className="hand-map-languages">
        <LanguageChoice />
      </div>
      <div className="hand-map-foot">
        <p data-foot="" data-spoken="" className="hand-map-line type-caption">
          {map.line}
        </p>
        <p data-foot="" className="hand-map-ways">
          <button type="button" className="link" onClick={() => useMap.getState().setOpen(false)}>
            <span data-spoken="">{map.close}</span>
          </button>
          <TextLink href={yourStarPath(copy.language)} onClick={followed(askBirthYear)}>
            {map.guest}
          </TextLink>
        </p>
      </div>
    </section>
  );
}
