"use client";

/**
 * The year in the corner, the second voice of the ending and the only number in it
 * that moves. How it moves is in `yearTrack.ts`.
 */

import { useEffect, useRef } from "react";

import { finale, subscribeFinale } from "@/lib/state/finale";

import { light } from "./exposure";
import { writeFigures } from "./figures";
import { CornerYears } from "./yearTrack";

export function EndingYear({ now }: { readonly now: Date }) {
  const corner = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = corner.current;
    if (!element) return;
    const cells = element.children;
    const years = new CornerYears(now);
    let year = 0;
    let lit = -1;
    const write = () => {
      const next = years.at(finale.elapsed);
      if (next.year !== year) {
        year = next.year;
        writeFigures(cells, String(year));
      }
      if (next.light !== lit) {
        lit = next.light;
        light(element, lit);
      }
    };
    write();
    return subscribeFinale(write);
  }, [now]);

  return (
    <p ref={corner} aria-hidden="true" className="ending-year">
      <span className="digit" />
      <span className="digit" />
      <span className="digit" />
      <span className="digit" />
    </p>
  );
}
