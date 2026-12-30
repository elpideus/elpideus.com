"use client";

/**
 * The question, and one enormous year to answer it with.
 *
 * Dragging, the wheel, the arrow keys and typing all work on the same thing, which is
 * a real text field with the role of a dial, laid invisibly over the figures. A phone
 * can therefore offer its number keys, a keyboard can just type, and a screen reader
 * is told the truth. The figures are written past React, since they change with every
 * pixel of a drag.
 *
 * The field has no name and the form goes nowhere: the year stays on this page.
 */

import { useEffect, useRef, useState, type SyntheticEvent } from "react";

import { writeFigures } from "@/components/ending/figures";
import { useCopy } from "@/components/language/LanguageProvider";
import { Button, ButtonTone } from "@/components/ui/primitives";
import { FIRST_YEAR, thisYear } from "@/lib/content/yourStarCopy";
import { useToday } from "@/lib/hooks/useToday";
import { findYourStar } from "@/lib/yourStar";

import { Portfolio } from "./Portfolio";
import { YearDial } from "./yearDial";
import { showStar, useYourStar } from "./view";

/** Pixels of drag for a year, and how far a press may wander and still be a tap. */
const PX_PER_YEAR = 9;
const TAP_SLOP = 6;
/** A flick is judged by its last moment. Seconds. */
const FLICK_WINDOW = 0.08;
/** One notch of a mouse is a year, and so are this many pixels of a trackpad. */
const NOTCH = 90;
const TRACKPAD_PX = 14;
/** Notches closer together than this are a spin, and a spin covers more ground. */
const SPIN_MS = 70;
const SPIN_YEARS = 3;

const KEY_YEARS: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 10,
  PageDown: -10,
  Home: -Infinity,
  End: Infinity,
};

const isDigit = (key: string) => /^\d$/.test(key);

/** Everything a hand can do to the figure. Returns what undoes it. */
function wire(form: HTMLFormElement, field: HTMLInputElement, figure: HTMLElement): () => void {
  const cells = figure.querySelectorAll(".digit");
  const most = thisYear();
  /** What has been typed of a new year. Null when the figure is a whole one. */
  let typed: string | null = null;

  const dial = new YearDial({
    least: FIRST_YEAR,
    most,
    start: useYourStar.getState().year,
    onTurn: (year) => writeFigures(cells, String(year)),
    onAim: (year) => {
      field.value = String(year);
      field.setAttribute("aria-valuenow", String(year));
      useYourStar.getState().setYear(year);
    },
  });

  /** Gives up on a year that was never finished. */
  const restore = () => {
    if (typed === null) return;
    typed = null;
    field.value = String(dial.year);
    writeFigures(cells, field.value);
  };

  const turn = (by: number) => {
    restore();
    dial.turn(by);
  };

  const onInput = (event: Event) => {
    const added = event instanceof InputEvent ? event.data : null;
    if (added && !/\d/.test(added)) {
      // Not a figure, so nothing happened.
      field.value = typed ?? String(dial.year);
      if (typed === null) field.select();
      return;
    }
    // It may still have been on its way somewhere, and would write over what is typed.
    dial.stop();
    const digits = field.value.replace(/\D/g, "");
    // The year was whole already, so another figure is the first of a new one.
    const fresh = digits.length > 4 && added ? added : digits;
    typed = fresh.replace(/\D/g, "").slice(0, 4);
    field.value = typed;
    writeFigures(cells, typed);
    if (typed.length < 4) return;
    const year = Number(typed);
    typed = null;
    dial.jump(year);
    // The figure and the field agree even when the year was out of reach.
    field.value = String(dial.year);
    writeFigures(cells, field.value);
    // The number keys of a phone cover the button that comes next.
    if (window.matchMedia("(pointer: coarse)").matches) field.blur();
    else field.select();
  };

  let pressed: { id: number; x: number; y: number } | null = null;
  let dragging = false;
  let trail: { at: number; moved: number }[] = [];

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    pressed = { id: event.pointerId, x: event.clientX, y: event.clientY };
    dragging = false;
    trail = [];
    field.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!pressed || event.pointerId !== pressed.id) return;
    // Right and up are later, whichever way a hand prefers.
    const moved = event.clientX - pressed.x - (event.clientY - pressed.y);
    if (!dragging) {
      if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < TAP_SLOP) return;
      dragging = true;
      figure.dataset.held = "true";
      restore();
      dial.grab();
    }
    pressed = { id: pressed.id, x: event.clientX, y: event.clientY };
    const at = event.timeStamp / 1000;
    trail = [...trail.filter((step) => at - step.at < FLICK_WINDOW), { at, moved }];
    const span = Math.max(at - trail[0].at, 1 / 120);
    const distance = trail.slice(1).reduce((sum, step) => sum + step.moved, 0);
    dial.drag(moved / PX_PER_YEAR, trail.length > 1 ? distance / span / PX_PER_YEAR : 0);
  };
  const onPointerEnd = (event: PointerEvent) => {
    if (!pressed || event.pointerId !== pressed.id) return;
    pressed = null;
    if (!dragging) return;
    dragging = false;
    delete figure.dataset.held;
    // Held still before letting go, it stays where it was put.
    const at = event.timeStamp / 1000;
    const last = trail[trail.length - 1];
    if (last && at - last.at > FLICK_WINDOW) dial.drag(0, 0);
    dial.release();
  };

  let charge = 0;
  let wheeledAt = 0;
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const now = performance.now();
    const delta = -(event.deltaY || event.deltaX);
    if (Math.abs(delta) >= NOTCH || event.deltaMode !== 0) {
      turn(Math.sign(delta) * (now - wheeledAt < SPIN_MS ? SPIN_YEARS : 1));
    } else {
      charge = Math.sign(delta) === Math.sign(charge) ? charge + delta : delta;
      const years = Math.trunc(charge / TRACKPAD_PX);
      charge -= years * TRACKPAD_PX;
      if (years !== 0) turn(years);
    }
    wheeledAt = now;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { target, key } = event;
    if (target instanceof Element && target.closest("[data-sound-control]")) return;
    if (key in KEY_YEARS) {
      event.preventDefault();
      event.stopPropagation();
      const by = KEY_YEARS[key];
      turn(Number.isFinite(by) ? by : by < 0 ? FIRST_YEAR - most : most - FIRST_YEAR);
    } else if (isDigit(key) && target !== field) {
      // The key is still on its way: it lands in the field, in place of what is there.
      field.focus({ preventScroll: true });
      field.select();
    } else if (key === "Enter" && !(target instanceof Element && target.closest("a, button, input"))) {
      event.preventDefault();
      form.requestSubmit();
    }
  };

  const onFocus = () => field.select();

  /** Half a year is not an answer, and must not quietly be taken for the last whole one. */
  const onSubmit = (event: Event) => {
    if (typed === null) return;
    event.preventDefault();
    event.stopPropagation();
  };

  writeFigures(cells, String(dial.year));
  field.value = String(dial.year);
  field.addEventListener("input", onInput);
  field.addEventListener("focus", onFocus);
  field.addEventListener("blur", restore);
  field.addEventListener("pointerdown", onPointerDown);
  field.addEventListener("pointermove", onPointerMove);
  field.addEventListener("pointerup", onPointerEnd);
  field.addEventListener("pointercancel", onPointerEnd);
  form.addEventListener("wheel", onWheel, { passive: false });
  form.addEventListener("submit", onSubmit);
  window.addEventListener("keydown", onKeyDown, { capture: true });
  return () => {
    dial.stop();
    field.removeEventListener("input", onInput);
    field.removeEventListener("focus", onFocus);
    field.removeEventListener("blur", restore);
    field.removeEventListener("pointerdown", onPointerDown);
    field.removeEventListener("pointermove", onPointerMove);
    field.removeEventListener("pointerup", onPointerEnd);
    field.removeEventListener("pointercancel", onPointerEnd);
    form.removeEventListener("wheel", onWheel);
    form.removeEventListener("submit", onSubmit);
    window.removeEventListener("keydown", onKeyDown, { capture: true });
  };
}

function find(event: SyntheticEvent): void {
  event.preventDefault();
  const { year, setAnswer } = useYourStar.getState();
  const match = findYourStar(year);
  setAnswer({ ...match, birthYear: year });
  showStar(match.stars[0]);
}

export interface AskYearProps {
  readonly shown: boolean;
  /** The visitor was on the site before they were here. */
  readonly inside: boolean;
}

export function AskYear({ shown, inside }: AskYearProps) {
  const { yourStar } = useCopy();
  const most = thisYear(useToday());
  const form = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [start] = useState(() => useYourStar.getState().year);

  useEffect(() => {
    if (!shown || !form.current || !field.current || !figure.current) return;
    return wire(form.current, field.current, figure.current);
  }, [shown]);

  useEffect(() => {
    if (!shown) return;
    // On a phone the field would bring its keys up over the question.
    const typing = window.matchMedia("(pointer: fine)").matches;
    (typing ? field : title).current?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <form ref={form} className="ask" data-shown={shown} inert={!shown} onSubmit={find} autoComplete="off">
      <h1 ref={title} tabIndex={-1} className="type-heading">
        {yourStar.question}
      </h1>
      <div ref={figure} className="ask-figure">
        <span aria-hidden="true">
          <span className="digit" />
          <span className="digit" />
          <span className="digit" />
          <span className="digit" />
        </span>
        <input
          ref={field}
          type="text"
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          role="spinbutton"
          aria-label={yourStar.figure}
          aria-valuemin={FIRST_YEAR}
          aria-valuemax={most}
          aria-valuenow={start}
          defaultValue={start}
          className="ask-field"
        />
      </div>
      <p className="type-caption">
        <span className="ask-hint">{yourStar.hint}</span>
        <span className="ask-hint" data-touch="">
          {yourStar.touchHint}
        </span>
      </p>
      <Button type="submit" tone={ButtonTone.Solid}>
        {yourStar.find}
      </Button>
      {inside ? null : <Portfolio />}
    </form>
  );
}
