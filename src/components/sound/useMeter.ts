"use client";

/**
 * Draws the live level into the control, outside React.
 *
 * Runs only while sound is on, and stops by itself in a background tab because
 * animation frames do.
 */

import { useEffect, useRef, type RefObject } from "react";

import { readLevels } from "@/lib/audio/meter";

/** Two pixels of the twelve: a dot. Matches the resting bar in `sound.css`. */
const LOWEST = 0.1667;

interface Meter {
  readonly bars: RefObject<HTMLSpanElement | null>;
  readonly swell: RefObject<HTMLSpanElement | null>;
}

export function useMeter(on: boolean): Meter {
  const bars = useRef<HTMLSpanElement>(null);
  const swell = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = Array.from(bars.current?.children ?? []) as HTMLElement[];
    const ring = swell.current;
    if (!on || !ring) return;

    const rest = () => {
      for (const bar of list) bar.style.transform = "";
      ring.style.transform = "";
      ring.style.opacity = "";
    };

    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const levels = readLevels(Math.min((now - last) / 1000, 0.1));
      last = now;
      list.forEach((bar, i) => {
        bar.style.transform = `scaleY(${(LOWEST + (1 - LOWEST) * levels[i]).toFixed(3)})`;
      });
      ring.style.transform = `scale(${(1.04 + 0.34 * levels[0]).toFixed(3)})`;
      ring.style.opacity = (levels[0] * 0.7).toFixed(3);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      rest();
    };
  }, [on]);

  return { bars, swell };
}
