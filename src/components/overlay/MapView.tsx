"use client";

/**
 * The words of the map: nine names, and one line about what they are.
 *
 * The map is the same sky seen from further away, so its labels are real links laid
 * over real stars. They come up with the camera as it pulls back, not on a clock of
 * their own, and they are the only thing there is to reach while it is open.
 */

import { useEffect, useLayoutEffect, useRef } from "react";

import { LanguageChoice } from "@/components/language/LanguageChoice";
import { useCopy } from "@/components/language/LanguageProvider";
import { InlineLink, StarLink } from "@/components/ui/primitives";
import { followed } from "@/components/your-star/Portfolio";
import { askBirthYear } from "@/components/your-star/view";
import { JOURNEY, getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { yourStarPath } from "@/lib/seo/routes";
import { readAnchor, subscribeAnchors } from "@/lib/state/anchors";
import { useJourney } from "@/lib/state/journey";
import { mapView, useMap } from "@/lib/state/map";
import { restPointer } from "@/lib/state/pointer";
import { clamp } from "@/lib/three/math";

/** Which side of its star a name sits on, so that no name lies on a line of the drawing. */
enum Side {
  Above = "above",
  Below = "below",
  Left = "left",
}

const SIDE: Partial<Record<StarId, Side>> = {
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

/** The part of the pull back during which the names come up. */
const NAMES_FROM = 0.62;
const NAMES_BY = 0.96;

/** From the star to its name, on top of what the star measures. */
const GAP = 12;
/** What a name centred on its star keeps between itself and the edge of the window. */
const EDGE = 12;

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  Home: -JOURNEY.length,
  End: JOURNEY.length,
};

function currentLabel(root: HTMLElement): HTMLElement | null {
  return root.querySelector<HTMLElement>("[aria-current]");
}

export function MapView() {
  const copy = useCopy();
  const { map } = copy;
  const open = useMap((state) => state.open);
  const focus = useJourney((state) => state.focus);
  const here = getStar(focus).parent ?? focus;
  const root = useRef<HTMLElement>(null);
  /** Half the width of every name. On a small window a name grows while it is pointed at. */
  const halves = useRef<number[] | null>(null);

  // In another language a name is not as wide.
  useLayoutEffect(() => {
    halves.current = null;
  }, [copy]);

  useEffect(() => {
    const element = root.current;
    const labels = [...(element?.querySelectorAll<HTMLElement>("[data-star]") ?? [])];
    const remeasure = () => {
      halves.current = null;
    };
    const changes = ["focusin", "focusout", "pointerover", "pointerout"] as const;
    for (const change of changes) element?.addEventListener(change, remeasure);
    window.addEventListener("resize", remeasure);
    let lit = -1;
    const stop = subscribeAnchors(() => {
      if (!root.current) return;
      const next = clamp((mapView.blend - NAMES_FROM) / (NAMES_BY - NAMES_FROM), 0, 1);
      if (next !== lit) {
        const risen = lit <= 0 && next > 0;
        lit = next;
        root.current.style.opacity = String(next);
        root.current.style.visibility = next > 0 ? "visible" : "hidden";
        // Into the map by the scene one is in, as soon as there is a name to stand on.
        if (risen && useMap.getState().open) currentLabel(root.current)?.focus({ preventScroll: true });
      }
      if (next === 0) return;
      const half = (halves.current ??= labels.map((label) => (label.firstElementChild?.clientWidth ?? 0) / 2));
      for (const [index, label] of labels.entries()) {
        const anchor = readAnchor(label.dataset.star ?? "");
        if (!anchor) continue;
        label.style.transform = `translate3d(${anchor.x.toFixed(2)}px, ${anchor.y.toFixed(2)}px, 0)`;
        label.style.setProperty("--away", `${(anchor.radius + GAP).toFixed(1)}px`);
        const room = half[index] + EDGE;
        const inside = clamp(anchor.x, room, window.innerWidth - room);
        label.style.setProperty("--aside", `${(inside - anchor.x).toFixed(1)}px`);
      }
    });
    return () => {
      stop();
      for (const change of changes) element?.removeEventListener(change, remeasure);
      window.removeEventListener("resize", remeasure);
    };
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!open || !element) return;

    /**
     * The arrows walk the names here. Flying is for the enter key. The hand is on the keys
     * now, so the pointer is on nothing until it moves, and the frame is back: under a
     * moving pointer there is none, and the ring around the star says it all.
     */
    const walk = (event: KeyboardEvent) => {
      restPointer();
      const by = STEPS[event.key];
      if (!by || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const links = [...element.querySelectorAll<HTMLElement>(".map-label")];
      const at = links.findIndex((link) => link === document.activeElement);
      const next = at < 0 ? currentLabel(element) : links[clamp(at + by, 0, links.length - 1)];
      next?.focus({ preventScroll: true });
    };

    /** One place on the map at a time: the focus goes with the pointer, and the keys go on from there. */
    const point = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
      event.target.closest<HTMLElement>(".map-label")?.focus({ preventScroll: true });
    };

    window.addEventListener("keydown", walk);
    element.addEventListener("pointerover", point);
    return () => {
      window.removeEventListener("keydown", walk);
      element.removeEventListener("pointerover", point);
      // Back out by the button that opened it, unless a flight has somewhere better to be.
      const { activeElement } = document;
      if (activeElement === document.body || element.contains(activeElement)) {
        document.getElementById("map-button")?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return (
    <section
      ref={root}
      aria-label={map.title}
      inert={!open}
      className="map-view"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <ol>
        {JOURNEY.map((id, step) => {
          const { section, star } = copy.star(id);
          const current = id === here;
          return (
            <li key={id} data-star={id} data-side={SIDE[id] ?? Side.Below} className="map-point">
              <StarLink
                to={id}
                lights
                aria-current={current ? "location" : undefined}
                data-current={current}
                data-sound-step={step}
                className="map-label link"
              >
                <span data-spoken="" className="text-[1.0625rem] leading-tight font-medium">{section}</span>
                {current ? <span className="sr-only">, {map.here}</span> : null}
                <small data-spoken="" className="map-distance text-[0.875rem] leading-snug">
                  {star}, {copy.light.distance(id)}
                </small>
              </StarLink>
            </li>
          );
        })}
      </ol>
      <p className="map-line type-caption">
        <span className="map-line-words" data-spoken="">{map.line} </span>
        <InlineLink
          href={yourStarPath(copy.language)}
          onClick={followed(askBirthYear)}
          className="pointer-events-auto"
          data-spoken=""
        >
          {map.guest}
        </InlineLink>
      </p>
      <div className="map-languages">
        <LanguageChoice />
      </div>
    </section>
  );
}
