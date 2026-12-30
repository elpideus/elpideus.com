"use client";

/**
 * The screen narrowing to the shape of a cinema for the length of a flight.
 *
 * Two bars, moved by the flight itself, so they close as the camera turns and are
 * gone by the time the star has filled its place. They never move on a timer. A flight
 * that ends early, because the map was opened in the middle of it, lets them go gently.
 */

import { useEffect, useRef } from "react";

import { subscribeFlight } from "@/lib/state/flight";
import { clamp, lerp } from "@/lib/three/math";

import { departures } from "./departures";

/** Shares of the flight spent closing, and the point from which they open again. */
const CLOSED_BY = 0.2;
const OPENS_FROM = 0.74;
/** What is left of the bars from one frame to the next once their flight is over. */
const RELEASE = 0.88;

function eased(value: number): number {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

/** `held` is how far the bars were closed at departure, by a flight this one overtook. */
function closedAt(progress: number, held: number): number {
  const closing = lerp(held, 1, eased(progress / CLOSED_BY));
  return closing * (1 - eased((progress - OPENS_FROM) / (1 - OPENS_FROM)));
}

export function Letterbox() {
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const departed = departures();
    let drawn = 0;
    let held = 0;
    return subscribeFlight((flight) => {
      if (departed(flight)) held = drawn;
      const left = drawn > 0.002 ? drawn * RELEASE : 0;
      const closed = flight.active ? closedAt(flight.progress, held) : left;
      if (closed === drawn) return;
      drawn = closed;
      const away = (1 - closed) * 100;
      const visibility = closed > 0 ? "visible" : "hidden";
      if (top.current) {
        top.current.style.transform = `translate3d(0, ${-away}%, 0)`;
        top.current.style.visibility = visibility;
      }
      if (bottom.current) {
        bottom.current.style.transform = `translate3d(0, ${away}%, 0)`;
        bottom.current.style.visibility = visibility;
      }
    });
  }, []);

  return (
    <div aria-hidden="true">
      <div ref={top} className="letterbox" data-edge="top" />
      <div ref={bottom} className="letterbox" data-edge="bottom" />
    </div>
  );
}
