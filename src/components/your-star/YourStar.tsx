"use client";

/**
 * "When were you born?", and the star that answers.
 *
 * Over the credits it is the last beat of the ending. Opened from a chat it is the
 * first page a stranger sees. It is one component for both, on every device, and which
 * of its two faces it shows is decided by the address alone.
 *
 * The list of stars is loaded with this file and with nothing else, so nobody pays for
 * it who has not come this far.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import "./your-star.css";

import { useCopy } from "@/components/language/LanguageProvider";
import type { YourStar as Star } from "@/lib/content/yourStars";
import { starColours } from "@/lib/seo/yourStarColours";
import { guestStar, subscribeGuestStar, useGuestStar } from "@/lib/state/guestStar";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { getYourStar } from "@/lib/yourStar";

import { AskYear } from "./AskYear";
import { STAR_NAME_ID, StarWords, WordsState } from "./StarWords";
import { leaveYourStar, useYourStar } from "./view";

/** Matches the fade of a leaving scene in `globals.css`. */
const LEAVE_MS = 270;
/** The share of the approach after which the star is close enough to be named. */
const ARRIVED_AT = 0.86;
/** If no frames are being drawn there is no approach either, and words matter more. */
const PATIENCE_MS = 9000;

/** The words on screen, which are a moment behind the address so that they can fade. */
function useWords(star: Star | null, ready: boolean): { star: Star | null; state: WordsState } {
  const [words, setWords] = useState({ star, arrived: false });
  if (words.star === null && star !== null) setWords({ star, arrived: false });
  const leaving = words.star !== star;

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setWords({ star, arrived: false }), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, star]);

  useEffect(() => {
    if (leaving || !star || !ready || words.arrived) return;
    const arrive = () => setWords((now) => (now.star === star ? { star, arrived: true } : now));
    const timer = window.setTimeout(arrive, PATIENCE_MS);
    const stop = subscribeGuestStar((signal) => {
      if (useGuestStar.getState().star?.slug !== star.slug) return;
      if (signal.visible && signal.arrival >= ARRIVED_AT) arrive();
    });
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [leaving, star, ready, words.arrived]);

  if (leaving) return { star: words.star, state: WordsState.Leaving };
  return { star, state: words.arrived ? WordsState.Shown : WordsState.Waiting };
}

/** A star in the address that this page has not met, after a reload further back in it. */
function useStarFrom(slug: string | null): Star | null {
  const star = useYourStar((state) => (slug ? state.known.get(slug) : undefined));
  useEffect(() => {
    if (!slug || star) return;
    const found = getYourStar(slug);
    if (found) useYourStar.getState().meet(found);
    else leaveYourStar();
  }, [slug, star]);
  return star ?? null;
}

/**
 * Tells the styles where the star really is. On touch the page decides that, and it is
 * not the same upright, on its side or on a tablet, so the words cannot assume it.
 */
function useStarPlace(root: RefObject<HTMLElement | null>, standing: boolean): void {
  useLayoutEffect(() => {
    if (!standing) return;
    let frame = 0;
    const measure = () => {
      const { visible, x, y, radius } = guestStar;
      if (!visible) return;
      root.current?.style.setProperty("--star-foot", `${Math.round(y + radius)}px`);
      root.current?.style.setProperty("--star-side", `${Math.round(x + radius)}px`);
    };
    // The sky answers a new window on its next frame, and says so at the end of it.
    const later = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(measure);
      });
    };
    measure();
    window.addEventListener("resize", later);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", later);
    };
  }, [root, standing]);
}

export interface YourStarProps {
  readonly open: boolean;
  readonly slug: string | null;
  readonly inside: boolean;
}

export function YourStar({ open, slug, inside }: YourStarProps) {
  const { yourStar } = useCopy();
  const opened = useOpening((state) => state.phase === OpeningPhase.Open);
  const answer = useYourStar((state) => state.answer);
  const star = useStarFrom(slug);
  const words = useWords(star, open && opened);
  const root = useRef<HTMLElement>(null);
  const shown = open && opened;
  const asking = shown && slug === null;
  const { star: named, state } = words;
  useStarPlace(root, state === WordsState.Shown);
  const theirs = named && answer?.stars.some((other) => other.slug === named.slug) ? answer : null;

  useEffect(() => {
    if (!shown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest("[data-sound-control]")) return;
      event.preventDefault();
      event.stopPropagation();
      leaveYourStar();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [shown]);

  // While the camera is on its way there is nothing to hold the focus, so this does. Whoever
  // is listening is told the name when there is something to go with it.
  useEffect(() => {
    if (!shown || slug === null) return;
    const name = state === WordsState.Shown ? document.getElementById(STAR_NAME_ID) : null;
    (name ?? root.current)?.focus({ preventScroll: true });
  }, [shown, slug, state]);

  const accent = named ? ({ "--star": starColours(named).corona } as CSSProperties) : undefined;

  return (
    <section
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={yourStar.label}
      tabIndex={-1}
      className="your-star"
      data-modal=""
      data-shown={shown}
      inert={!shown}
      style={accent}
    >
      <div className="scrim star-scrim" aria-hidden="true" data-lit={state === WordsState.Shown} />
      {inside ? (
        <button type="button" className="aside-leave link type-ui" data-lit="true" onClick={leaveYourStar}>
          <span>{yourStar.leave}</span>
        </button>
      ) : null}
      <AskYear shown={asking} inside={inside} />
      {named ? (
        <StarWords key={named.slug} star={named} answer={theirs} state={state} inside={inside} />
      ) : null}
    </section>
  );
}
