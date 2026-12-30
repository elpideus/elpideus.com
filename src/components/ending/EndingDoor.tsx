"use client";

/**
 * The way into the ending on a page that scrolls: open sky after the last scene.
 *
 * It fills the place it is given at the very end of the page and shows nothing itself. The
 * row above it does: the line in `EndingInvitation` is drawn by as much of this sky as has
 * been scrolled, and is whole at the end of the page, where the ending starts. So the two
 * are one thing, to be pressed or to be pulled.
 *
 * It starts when the page has been scrolled to its end by a movement that began with that
 * row, the last line of Contact, already in view. A flick from further up runs out in
 * the sky and stops there: arriving at the last line is reading, and only going on
 * after it is a wish. From that rest, one more pull is enough.
 *
 * Whoever leaves the ending gets Contact back, and not the empty sky that led out of it.
 */

import { useEffect, useRef } from "react";

import { yourStarView } from "@/components/your-star/view";
import { StarId } from "@/lib/graph/types";
import { FinalePhase, useFinale } from "@/lib/state/finale";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { clamp } from "@/lib/three/math";

import { writePull } from "./pull";

/** Pixels of thumb, and of wheel on a tablet with a trackpad, once there is nothing left to scroll. */
const PULL_PX = 96;
const WHEEL_PX = 260;
/** After this long without the wheel, the next turn of it is a new movement. */
const QUIET_MS = 160;
/** The browser's bars move by fractions of a pixel. That is not something left to scroll. */
const ROUNDING = 4;

const ONWARD_KEYS = new Set(["ArrowDown", "PageDown", "End", " "]);

const isOver = () => useFinale.getState().phase === FinalePhase.Idle;

function mayStart(): boolean {
  return (
    isOver() &&
    useOpening.getState().phase === OpeningPhase.Open &&
    useJourney.getState().focus === StarId.Canopus &&
    !useMap.getState().open &&
    !yourStarView(window.location.pathname).open
  );
}

export function EndingDoor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    /** How far the end of Contact has come up from the bottom of the screen. */
    const past = () => window.innerHeight - element.getBoundingClientRect().top;
    // Under a project the door is not laid out, and a page of another scene ends elsewhere.
    const inView = () => element.offsetHeight > 0 && past() >= -ROUNDING;
    const atEnd = () =>
      document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= ROUNDING;

    /** The movement under way began with the end of Contact in view. */
    let meant = false;
    let from: { readonly x: number; readonly y: number } | null = null;
    let top = window.scrollY;
    let charge = 0;
    let wheeledAt = -Infinity;
    /** The ending was entered through here, and not by the button in Contact. */
    let entered = false;

    const start = () => {
      if (!meant || !mayStart()) return;
      meant = false;
      from = null;
      charge = 0;
      entered = true;
      useFinale.getState().start();
    };

    /** At rest on the row not a pixel of the line is drawn, or it would seem to be under way. */
    const draw = () => {
      const room = element.offsetHeight - ROUNDING * 2;
      writePull(room > 0 ? clamp((past() - ROUNDING) / room, 0, 1) : 0);
    };

    const onScroll = () => {
      const down = window.scrollY > top;
      top = window.scrollY;
      draw();
      if (down && atEnd()) start();
    };

    const onTouchStart = (event: TouchEvent) => {
      const [touch] = event.touches;
      meant = event.touches.length === 1 && inView();
      from = meant && atEnd() ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!from) return;
      const [touch] = event.touches;
      const up = from.y - touch.clientY;
      // Across is somebody else's gesture.
      if (up >= PULL_PX && Math.abs(touch.clientX - from.x) < up) start();
    };

    const onWheel = (event: WheelEvent) => {
      const now = performance.now();
      if (now - wheeledAt > QUIET_MS) {
        meant = inView();
        charge = 0;
      }
      wheeledAt = now;
      charge = event.deltaY > 0 && atEnd() ? charge + event.deltaY : 0;
      if (charge >= WHEEL_PX) start();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented || !ONWARD_KEYS.has(event.key)) return;
      // In a field or on a button these keys belong to it.
      if (event.target instanceof Element && event.target.closest("input, textarea, a, button")) return;
      meant = inView();
      if (atEnd()) start();
    };

    const stopListening = useFinale.subscribe(() => {
      if (!entered || !isOver()) return;
      entered = false;
      // Gone somewhere else instead, and the page is being put there already.
      if (useJourney.getState().focus !== StarId.Canopus || useMap.getState().open) return;
      window.scrollTo({ top: window.scrollY - past(), behavior: "instant" });
      top = window.scrollY;
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      stopListening();
      writePull(0);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return <div ref={root} aria-hidden="true" style={{ height: "100%" }} />;
}
