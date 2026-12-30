"use client";

/**
 * The door to the ending: the last row of Contact, in both builds.
 *
 * It shows what the ending does and gives none of it away. The nine stars stand as they do
 * on the map, joined by a line so faint that it is only a promise. Pointed at, light runs
 * back along it from the last star to the first, which is the way the camera is about to
 * fall. On a phone the thumb does that: the open sky under this row is the rest of the
 * line, and the ending starts when it is whole. See `EndingDoor`.
 *
 * It comes after everything an employer needs and is not in the way of any of it.
 */

import { useEffect, useRef, type CSSProperties } from "react";

import "./invitation.css";

import { useCopy } from "@/components/language/LanguageProvider";
import { JOURNEY, getStar } from "@/lib/graph/nodes";
import { StarId } from "@/lib/graph/types";
import { useFinale } from "@/lib/state/finale";
import { clamp } from "@/lib/three/math";

import { subscribePull } from "./pull";

/**
 * Where the map has its stars on a wide screen, in pixels of a drawing this large, and how
 * large each is drawn: in the order they are bright to the eye, from Sirius, the brightest
 * there is, down to Proxima, which nobody has ever seen without a telescope.
 */
type Place = readonly [x: number, y: number, size: number];

const WIDTH = 768;
const HEIGHT = 212;
const NOWHERE: Place = [0, 0, 0];
const PLACES: Partial<Record<StarId, Place>> = {
  [StarId.Sirius]: [0, 142, 1.3],
  [StarId.Vega]: [92, 19, 1.04],
  [StarId.Polaris]: [219, 0, 0.76],
  [StarId.Betelgeuse]: [283, 103, 0.96],
  [StarId.Rigel]: [397, 190, 1.02],
  [StarId.Antares]: [470, 57, 0.86],
  [StarId.Aldebaran]: [577, 21, 0.9],
  [StarId.Proxima]: [654, 126, 0.56],
  [StarId.Canopus]: [768, 212, 1.16],
};

interface Drawn {
  readonly id: StarId;
  readonly place: Place;
  /** How much of the whole line has been drawn when it gets here. */
  readonly at: number;
}

/** The stars in the order the light reaches them: backwards, like the ending. */
const STARS: readonly Drawn[] = (() => {
  const places = [...JOURNEY].reverse().map((id) => ({ id, place: PLACES[id] ?? NOWHERE }));
  const lengths = places.map(({ place }, i) =>
    i === 0 ? 0 : Math.hypot(place[0] - places[i - 1].place[0], place[1] - places[i - 1].place[1]),
  );
  const whole = lengths.reduce((sum, length) => sum + length, 0);
  let sum = 0;
  return places.map((star, i) => {
    sum += lengths[i];
    return { ...star, at: sum / whole };
  });
})();

/** Rounded, because the server and the browser do not agree on the last digit of a sine. */
const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** One length of the line, laid from the star the light leaves to the one it goes to. */
const LEGS = STARS.slice(1).map((to, i) => {
  const from = STARS[i];
  const across = to.place[0] - from.place[0];
  const down = to.place[1] - from.place[1];
  return {
    id: to.id,
    from: from.at,
    share: to.at - from.at,
    style: {
      left: percent(from.place[0], WIDTH),
      top: percent(from.place[1], HEIGHT),
      width: percent(Math.hypot(across, down), WIDTH),
      "--turn": `${Math.atan2(down, across).toFixed(5)}rad`,
      "--from": from.at.toFixed(4),
      "--share": (to.at - from.at).toFixed(4),
    } as CSSProperties,
  };
});

export function EndingInvitation() {
  const { invitation } = useCopy().ending;
  const drawing = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = drawing.current;
    if (!element) return;
    const lines = [...element.querySelectorAll<HTMLElement>(".invitation-light")];
    const stars = [...element.querySelectorAll<HTMLElement>(".invitation-star")];
    return subscribePull((drawn) => {
      element.dataset.pulled = String(drawn > 0);
      LEGS.forEach(({ from, share }, i) => {
        lines[i].style.transform = drawn > 0 ? `scaleX(${clamp((drawn - from) / share, 0, 1).toFixed(3)})` : "";
      });
      STARS.forEach(({ at }, i) => {
        stars[i].dataset.reached = String(drawn > 0 && drawn >= at - 0.001);
      });
    });
  }, []);

  return (
    <button type="button" className="invitation" onClick={() => useFinale.getState().start()}>
      <span ref={drawing} className="invitation-drawing" aria-hidden="true">
        {LEGS.map(({ id, style }) => (
          <span key={id} className="invitation-leg" style={style}>
            <span className="invitation-light" />
          </span>
        ))}
        {STARS.map(({ id, place, at }) => (
          <span
            key={id}
            className="invitation-place"
            style={
              {
                left: percent(place[0], WIDTH),
                top: percent(place[1], HEIGHT),
                "--of": getStar(id).color,
                "--bright": place[2],
                "--at": at.toFixed(4),
              } as CSSProperties
            }
          >
            <span className="invitation-star" />
          </span>
        ))}
      </span>
      <span className="invitation-title">{invitation.title}</span>
      <span className="invitation-line">{invitation.line}</span>
    </button>
  );
}
