"use client";

/**
 * The ending, as everything that can be read during it.
 *
 * It has the whole screen, on every device, and there is nothing on it but type over
 * the moving sky. All of it is laid out once and then only lit: `finale.elapsed` is
 * the one clock, the camera and the music run on it too, and nothing here starts a
 * timer of its own. It stays mounted between showings, so starting is instant.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import "./ending.css";

import { useCopy } from "@/components/language/LanguageProvider";
import { CREDITS_AT, spokenLine } from "@/lib/content/ending";
import { FinalePhase, finale, subscribeFinale, useFinale } from "@/lib/state/finale";

import { Credits } from "./Credits";
import { EndingLines } from "./EndingLines";
import { EndingYear } from "./EndingYear";
import { Leave } from "./Leave";
import { PassingStars } from "./PassingStars";
import { Exposures } from "./exposure";
import { useEndingInput } from "./useEndingInput";

/** Seconds "Leave" stays after the last movement, and how long the first frames are left alone. */
const LEAVE_STAYS = 2.6;
const UNDISTURBED = 0.6;
/**
 * Whoever sits still has to know that there is a way out too, or the only one they see is
 * closing the tab. It goes dark again while the first line is being read.
 */
const LEAVE_OFFERED_UNTIL = 5.5;

/** How "Leave" is lit: `aside.css` has a look for each. */
enum Way {
  Dark = "false",
  Offered = "offered",
  Lit = "true",
}

export interface EndingProps {
  /** Something stands in front of it: the visitor's own star, asked for from the credits. */
  readonly covered: boolean;
}

export function Ending({ covered }: EndingProps) {
  const { ending, profile } = useCopy();
  const playing = useFinale((state) => state.phase !== FinalePhase.Idle);
  const startedAt = useFinale((state) => state.startedAt);
  // The night it is watched, taken once so that no year changes halfway through.
  const [now] = useState(() => new Date());
  const lines = useMemo(() => ending.lines(now), [ending, now]);
  const root = useRef<HTMLElement>(null);
  const spoken = useRef<HTMLParagraphElement>(null);
  const out = useRef<HTMLButtonElement>(null);
  const stirredAt = useRef(-Infinity);
  const listening = playing && !covered;

  useEffect(() => {
    if (!root.current) return;
    const exposures = new Exposures(root.current);
    let said = "";
    const write = () => {
      const { elapsed } = finale;
      exposures.write(elapsed);

      const line = lines.find(({ from, to }) => elapsed >= from && elapsed < to);
      const say = line
        ? spokenLine(line)
        : elapsed >= CREDITS_AT.name
          ? `${profile.name}. ${profile.role}.`
          : said;
      if (say !== said && spoken.current) {
        said = say;
        spoken.current.textContent = say;
      }

      const lit =
        elapsed >= CREDITS_AT.actions ||
        (elapsed > UNDISTURBED && elapsed - stirredAt.current < LEAVE_STAYS) ||
        document.activeElement === out.current;
      if (out.current && root.current) {
        const offered = elapsed > UNDISTURBED && elapsed < LEAVE_OFFERED_UNTIL;
        const way = lit ? Way.Lit : offered ? Way.Offered : Way.Dark;
        if (out.current.dataset.lit !== way) out.current.dataset.lit = way;
        // With nothing on the screen but the film, a pointer lying on it is a smudge.
        root.current.dataset.still = String(!lit);
      }
    };
    write();

    const unsubscribe = [
      subscribeFinale(write),
      // Before the first frame of a new showing, so the last one cannot flash up in it.
      useFinale.subscribe((state, previous) => {
        if (state.startedAt === previous.startedAt) return;
        stirredAt.current = -Infinity;
        said = "";
        if (spoken.current) spoken.current.textContent = "";
        root.current?.querySelector("[data-credits-scroll]")?.scrollTo(0, 0);
        write();
      }),
    ];
    return () => unsubscribe.forEach((stop) => stop());
  }, [lines, profile]);

  // Every showing takes the keyboard, a repeated one included: its button has just gone dark.
  useEffect(() => {
    if (playing) root.current?.focus({ preventScroll: true });
  }, [playing, startedAt]);

  // Back from their own star: to the question that led there.
  useEffect(() => {
    if (!covered) return;
    const question = root.current?.querySelector<HTMLElement>(".credits-question");
    return () => {
      window.requestAnimationFrame(() => question?.focus({ preventScroll: true }));
    };
  }, [covered]);

  const stir = useCallback(() => {
    stirredAt.current = finale.elapsed;
  }, []);
  useEndingInput({ root, listening, onStir: stir });

  return (
    <section
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={ending.label}
      tabIndex={-1}
      className="ending"
      data-modal=""
      data-shown={listening}
      inert={!listening}
    >
      <Leave ref={out} />
      <EndingLines lines={lines} />
      <PassingStars now={now} />
      <EndingYear now={now} />
      <p ref={spoken} aria-live="polite" className="sr-only" />
      <Credits />
    </section>
  );
}
