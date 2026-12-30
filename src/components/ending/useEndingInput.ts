"use client";

/**
 * What a hand can do during the ending: leave it, or read the credits.
 *
 * Leaving is any gesture that would have scrolled back: the wheel, a thumb pulling
 * down, the keys that read upwards, or Escape. It takes a pull and not a twitch,
 * because the ending is often started by a wheel that is still spinning.
 *
 * The keys are caught before the rest of the site hears them. Nothing else on the
 * page has anything to say while this has the screen.
 */

import { useEffect, type RefObject } from "react";

import { FinalePhase, useFinale } from "@/lib/state/finale";

/** Wheel delta that leaves. The same pull that leaves a scene after reading it. */
const WHEEL_BACK = 260;
/** After this long without the wheel, a pull starts over. */
const QUIET_MS = 160;
/** Pixels a thumb pulls down to leave. */
const SWIPE_BACK = 96;
/** Pixels an arrow key scrolls the credits, and the share of the view a page key does. */
const LINE_PX = 110;
const PAGE_SHARE = 0.8;

const BACK_KEYS = new Set(["ArrowUp", "PageUp", "ArrowLeft", "Home"]);
const FORWARD_KEYS = new Set(["ArrowDown", "PageDown", "ArrowRight", "End", " "]);

const leave = () => useFinale.getState().stop();
const inCredits = () => useFinale.getState().phase === FinalePhase.Credits;

function isWithin(target: EventTarget | null, selector: string): boolean {
  return target instanceof Element && target.closest(selector) !== null;
}

/** Moves the credits by a key. Says whether there was anywhere left to go. */
function readOn(scroller: HTMLElement, key: string, repeat: boolean): boolean {
  const sign = BACK_KEYS.has(key) ? -1 : 1;
  const room =
    sign < 0 ? scroller.scrollTop : scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
  if (room <= 1) return false;
  const far = key === "Home" || key === "End";
  const page = key === "PageUp" || key === "PageDown" || key === " ";
  scroller.scrollBy({
    top: sign * (far ? room : page ? scroller.clientHeight * PAGE_SHARE : LINE_PX),
    behavior: repeat ? "auto" : "smooth",
  });
  return true;
}

export interface EndingInput {
  readonly root: RefObject<HTMLElement | null>;
  /** False while it is not on screen, or while something stands in front of it. */
  readonly listening: boolean;
  /** Any movement, touch or key: somebody is there. */
  readonly onStir: () => void;
}

export function useEndingInput({ root, listening, onStir }: EndingInput): void {
  useEffect(() => {
    const element = root.current;
    if (!listening || !element) return;
    const scroller = element.querySelector<HTMLElement>("[data-credits-scroll]");
    /** Something above the first line of the credits is still to be read. */
    const scrolled = () => inCredits() && (scroller?.scrollTop ?? 0) > 1;

    let charge = 0;
    let wheeledAt = 0;
    /** This turn of the wheel has scrolled the credits, so what is left of it is momentum. */
    let spent = false;
    const onWheel = (event: WheelEvent) => {
      const now = performance.now();
      if (now - wheeledAt > QUIET_MS) {
        charge = 0;
        spent = false;
      }
      wheeledAt = now;
      if (inCredits() && (event.deltaY > 0 || scrolled())) {
        spent = true;
        // Beside the column it scrolls all the same.
        if (scroller && !scroller.contains(event.target as Node)) {
          event.preventDefault();
          scroller.scrollTop += event.deltaY;
        }
        return;
      }
      event.preventDefault();
      if (spent) return;
      charge = event.deltaY < 0 ? charge + event.deltaY : 0;
      if (charge < -WHEEL_BACK) leave();
    };

    let from: { readonly x: number; readonly y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      onStir();
      const [touch] = event.touches;
      from = event.touches.length === 1 && !scrolled() ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!from) return;
      const [touch] = event.touches;
      const down = touch.clientY - from.y;
      if (down < SWIPE_BACK || Math.abs(touch.clientX - from.x) > down) return;
      from = null;
      leave();
    };

    // Browsers report a move when the page changes under a pointer that is lying still.
    const onMove = (event: PointerEvent) => {
      if (event.movementX !== 0 || event.movementY !== 0) onStir();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isWithin(event.target, "[data-sound-control]")) return;
      onStir();
      const { key } = event;
      if (key === " " && isWithin(event.target, "a, button")) return;
      const back = BACK_KEYS.has(key);
      if (key !== "Escape" && !back && !FORWARD_KEYS.has(key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (key === "Escape") leave();
      else if (inCredits() && scroller && readOn(scroller, key, event.repeat)) return;
      // Holding a key down to reach the top is not asking to leave.
      else if (back && !event.repeat) leave();
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("touchstart", onTouchStart, { passive: true });
    element.addEventListener("touchmove", onTouchMove, { passive: true });
    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("focusin", onStir);
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("touchstart", onTouchStart);
      element.removeEventListener("touchmove", onTouchMove);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("focusin", onStir);
      window.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [root, listening, onStir]);
}
