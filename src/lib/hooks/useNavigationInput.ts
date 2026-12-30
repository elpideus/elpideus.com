"use client";

/**
 * All of the visitor's navigation input in one place.
 *
 * A scene is read before it is left. The wheel and the keys scroll the scene in
 * view, wherever the pointer is, and only at the end of it does the same gesture
 * travel, after an extra pull: enough to be meant, never enough to be work.
 *
 * Wheel and trackpad gestures accumulate into a charge rather than mapping one
 * event to one step: trackpads emit dozens of tiny deltas per flick and mice emit
 * a handful of large ones, and charge makes both feel the same.
 */

import { useEffect } from "react";

import { JOURNEY, getStar } from "@/lib/graph/nodes";
import { StarDepth } from "@/lib/graph/types";
import { CursorMode, setCursorMode } from "@/lib/state/cursor";
import { FinalePhase, useFinale } from "@/lib/state/finale";
import { TravelIntent, TravelPhase, canOvertake, useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { pull } from "@/lib/state/pull";
import { ViewGesture, dollyBy, orbitBy, viewIntent } from "@/lib/state/view";
import { clamp } from "@/lib/three/math";

/** Accumulated wheel delta that leaves a scene with nothing to scroll. */
const CHARGE = 130;
/** The same at the end of a scene that has been scrolled: a pull, not a nudge. */
const CHARGE_AFTER_SCROLL = 260;
/** After this long without input a gesture is over, and the next turn of the wheel is a new one. */
const QUIET_MS = 160;
/** What it has pulled lasts longer: many people turn a wheel one unhurried notch at a time. */
const HOLD_MS = 900;
/**
 * Whoever has come to the last line rests there this long, counted from when the text last
 * moved. People read in turns of the wheel, half a second apart, and the turn that finds no
 * more text was made for the text.
 */
const REST_MS = 700;
/** Wheel deltas above this are a deliberate, fast flick. Also the size of a mouse notch. */
const FAST_DELTA = 90;
/** Under this, momentum has all but run out. No notch of a mouse is ever this small. */
const FAINT_DELTA = 40;
/** Pixels an arrow key scrolls, and the share of the view a page key does. */
const LINE_PX = 110;
const PAGE_SHARE = 0.8;

/** Things that answer to the pointer themselves, or hold text someone may be selecting. */
const OWN_POINTER =
  "input, textarea, select, button, a, [data-native-scroll], [data-panel-drag], [data-modal]";

function isWithin(target: EventTarget | null, selector: string): boolean {
  // `Element`, not `HTMLElement`: a press on an icon often lands on its SVG.
  return target instanceof Element && target.closest(selector) !== null;
}

/**
 * The scrolling part of the scene in view. None during a flight: the next scene is
 * already in place by then, but nobody has seen it, so nobody can mean to scroll it.
 */
function sceneScroller(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-state="shown"] [data-scene-scroll]');
}

/** Pixels left to scroll in a direction. */
function roomIn(scroller: HTMLElement | null, sign: number): number {
  if (!scroller) return 0;
  const room =
    sign > 0
      ? scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
      : scroller.scrollTop;
  // Fractions of a pixel are rounding, not text.
  return room > 1 ? room : 0;
}

/** When the text of a scene last moved, whatever moved it. */
let textMovedAt = -Infinity;

function onScroll(event: Event): void {
  if (event.target instanceof Element && event.target.matches("[data-scene-scroll]")) {
    textMovedAt = performance.now();
  }
}

function hasRested(): boolean {
  return performance.now() - textMovedAt > REST_MS;
}

/** One scene on or back. Past the last scene there is only the ending. */
function travel(sign: number, intent: TravelIntent, speed: number): boolean {
  const state = useJourney.getState();
  if (!canOvertake(state, performance.now())) return false;
  if (sign > 0 && state.focus === JOURNEY[JOURNEY.length - 1]) {
    // Someone racing through the scenes has not seen the last one yet. The ending is asked for from there.
    if (state.phase !== TravelPhase.Settled) return false;
    useFinale.getState().start();
  } else state.step(sign, intent, speed);
  return true;
}

class WheelGesture {
  private charge = 0;
  private lastAt = 0;
  private lastSign = 0;
  private lastSize = 0;
  /** The gesture under way has scrolled text, so what is left of it is momentum. */
  private spent = false;
  /** It has been scrolling that text without a break. Nothing it does can leave the scene. */
  private reading = false;
  /** The gesture under way has changed the scene. The rest of it is not for the new one. */
  private flown = false;
  private wanted = 0;
  private rest = 0;

  handle(event: WheelEvent): void {
    // The sound control and the video turn the wheel into something of their own.
    if (event.defaultPrevented) return;
    if (isWithin(event.target, "[data-modal]")) {
      if (!isWithin(event.target, "[data-native-scroll]")) event.preventDefault();
      return;
    }
    // A text field that still has something to scroll keeps the wheel.
    if (event.target instanceof HTMLTextAreaElement) {
      const { scrollHeight, clientHeight } = event.target;
      if (scrollHeight > clientHeight) return;
    }

    const now = performance.now();
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      event.preventDefault();
      dollyBy(clamp(event.deltaY * 0.01, -1.5, 1.5), now);
      return;
    }

    const size = Math.abs(event.deltaY);
    const sign = Math.sign(event.deltaY);
    if (sign === 0) return;

    const quiet = now - this.lastAt;
    const fresh = quiet > QUIET_MS || sign !== this.lastSign;
    if (fresh) {
      // Only at a star. In flight, notches that far apart are no wish to overtake.
      const holds = quiet < HOLD_MS && sign === this.lastSign && useJourney.getState().phase === TravelPhase.Settled;
      if (!holds) this.charge = 0;
      this.spent = false;
      this.flown = false;
      this.reading = false;
    }
    // Momentum only ever fades. Anything as strong as before is a hand.
    const pushed = size >= FAST_DELTA && size >= this.lastSize;
    if (size < FAINT_DELTA) this.reading = false;
    this.lastAt = now;
    this.lastSign = sign;
    this.lastSize = size;

    if (useFinale.getState().phase !== FinalePhase.Idle) {
      event.preventDefault();
      this.charge += event.deltaY;
      if (this.charge < -CHARGE_AFTER_SCROLL) {
        this.release();
        useFinale.getState().stop();
      }
      return;
    }

    const scroller = useMap.getState().open ? null : sceneScroller();
    if (roomIn(scroller, sign) > 0 && scroller) {
      if (this.flown && !pushed) {
        event.preventDefault();
        return;
      }
      // Where the last scroll was headed says nothing about a scene just arrived at.
      const anew = fresh || this.flown;
      this.flown = false;
      this.spent = true;
      this.reading = true;
      this.release();
      if (!scroller.contains(event.target as Node)) {
        event.preventDefault();
        this.scroll(scroller, event.deltaY, anew);
      }
      return;
    }

    event.preventDefault();
    if (useMap.getState().open) return;
    // Every notch of a mouse is as strong as the last, so a wheel that is still turning
    // from the words is no push: it has to stop first, or anyone reading fast flies off.
    if (this.reading || (this.spent && !pushed)) return;
    // A turn that began before the reader had rested is not a pull either, however long it goes on.
    if (!hasRested()) {
      this.reading = true;
      this.spent = true;
      return;
    }

    this.charge += event.deltaY;
    const enough = scroller && scroller.scrollHeight > scroller.clientHeight + 1 ? CHARGE_AFTER_SCROLL : CHARGE;
    pull.amount = clamp(this.charge / enough, -1, 1);
    window.clearTimeout(this.rest);
    this.rest = window.setTimeout(() => this.release(), HOLD_MS);
    if (Math.abs(this.charge) < enough) return;

    if (travel(sign, TravelIntent.Scroll, clamp(size / FAST_DELTA, 0, 1))) this.flown = true;
    this.release();
    this.spent = true;
  }

  /** Scrolls the scene from outside it. A mouse wheel moves in jumps, so those are smoothed. */
  private scroll(scroller: HTMLElement, delta: number, anew: boolean): void {
    if (Math.abs(delta) < FAST_DELTA) {
      scroller.scrollTop += delta;
      return;
    }
    const from = anew ? scroller.scrollTop : this.wanted;
    this.wanted = clamp(from + delta, 0, scroller.scrollHeight - scroller.clientHeight);
    scroller.scrollTo({ top: this.wanted, behavior: "smooth" });
  }

  release(): void {
    this.charge = 0;
    pull.amount = 0;
    window.clearTimeout(this.rest);
  }
}

/** Keys that read on. The arrows across are for the scenes, like the keys of a player. */
const READING_KEYS: Record<string, { readonly sign: number; readonly page: boolean }> = {
  ArrowDown: { sign: 1, page: false },
  PageDown: { sign: 1, page: true },
  " ": { sign: 1, page: true },
  ArrowUp: { sign: -1, page: false },
  PageUp: { sign: -1, page: true },
};

function handleReadingKey(event: KeyboardEvent): void {
  const reading = READING_KEYS[event.key];
  // Space presses the button it is on, and shift turns it around.
  if (event.key === " " && isWithin(event.target, "a, button, summary")) return;
  const sign = event.key === " " && event.shiftKey ? -1 : reading.sign;
  event.preventDefault();

  const scroller = sceneScroller();
  if (scroller && roomIn(scroller, sign) > 0) {
    scroller.scrollBy({
      top: sign * (reading.page ? scroller.clientHeight * PAGE_SHARE : LINE_PX),
      behavior: event.repeat ? "auto" : "smooth",
    });
    return;
  }
  // Holding a key down to reach the end is not asking to leave, and neither is the press that finds it.
  if (!event.repeat && hasRested()) travel(sign, TravelIntent.Keyboard, 0.9);
}

/** Up one level: out of the ending, out of the map, or from a project back to all of them. */
function goUp(): boolean {
  if (useFinale.getState().phase !== FinalePhase.Idle) {
    useFinale.getState().stop();
    return true;
  }
  if (useMap.getState().open) {
    useMap.getState().setOpen(false);
    return true;
  }
  const journey = useJourney.getState();
  const star = getStar(journey.focus);
  if (star.depth !== StarDepth.Satellite || !star.parent) return false;
  journey.focusStar(star.parent, TravelIntent.Keyboard);
  return true;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (useOpening.getState().phase !== OpeningPhase.Open) return;
  if (isWithin(event.target, "input, textarea, select, [data-modal], [data-own-keys]")) return;

  if (event.key === "Escape") {
    if (goUp()) event.preventDefault();
    return;
  }
  if (useFinale.getState().phase !== FinalePhase.Idle) return;

  if (event.key.toLowerCase() === "m") {
    if (event.repeat) return;
    event.preventDefault();
    useMap.getState().toggle();
    return;
  }
  // The map has nine names to walk between and no scene to scroll. See `MapView`.
  if (useMap.getState().open) return;

  const journey = useJourney.getState();
  if (event.key in READING_KEYS) handleReadingKey(event);
  else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    travel(event.key === "ArrowRight" ? 1 : -1, TravelIntent.Keyboard, 0.9);
  } else if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    journey.goToIndex(event.key === "Home" ? 0 : JOURNEY.length - 1, TravelIntent.Keyboard, 0.2);
  }
}

export function useNavigationInput(): void {
  useEffect(() => {
    const wheel = new WheelGesture();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onWheel = (event: WheelEvent) => wheel.handle(event);

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || isWithin(event.target, OWN_POINTER)) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };

    const onPointerMove = (event: PointerEvent) => {
      viewIntent.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      viewIntent.pointerY = -((event.clientY / window.innerHeight) * 2 - 1);
      if (!dragging) return;
      viewIntent.gesture = ViewGesture.Orbiting;
      setCursorMode(CursorMode.Grabbing);
      orbitBy(event.clientX - lastX, event.clientY - lastY, performance.now());
      lastX = event.clientX;
      lastY = event.clientY;
    };

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (viewIntent.gesture !== ViewGesture.Orbiting) return;
      viewIntent.gesture = ViewGesture.Idle;
      viewIntent.lastInteraction = performance.now();
      setCursorMode(CursorMode.Default);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      wheel.release();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}
