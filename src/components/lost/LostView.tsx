"use client";

/**
 * The 404: a black hole, one sentence, and the way back.
 *
 * Built like the rest of the site, a canvas underneath and the readable things
 * laid over it, but it is a page of its own: there is no map here to fly
 * through, so its links are ordinary ones and load the site from the start.
 * Three deliberate clicks into the shadow open Trailblazing Rovers, which is the
 * only reward for poking at a black hole that anyone has ever received.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import "@/styles/lost.css";
import { useCopy } from "@/components/language/LanguageProvider";
import { Mark } from "@/components/ui/Mark";
import { Button, ButtonLink, TextLink } from "@/components/ui/primitives";
import { PROFILE } from "@/lib/content/profile";
import { StarId } from "@/lib/graph/types";
import { useWindowDrag, type DragOffset } from "@/lib/hooks/useWindowDrag";
import { starPath } from "@/lib/seo/routes";
import { DriftRun } from "./DriftRun";
import { LostScene } from "./LostScene";

/**
 * Where the visitor has dragged the game, in CSS pixels. Module level and
 * mutable on purpose: the drag writes to it on every pointer move, and only one
 * of these windows can ever exist.
 */
const windowOffset = { x: 0, y: 0 };

function Rovers({ onClose }: { readonly onClose: () => void }) {
  const { rovers } = useCopy();
  const [dragging, setDragging] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  // `translate` centres the window in the stylesheet, so `transform` is free for the drag.
  const applyOffset = useCallback((next: DragOffset) => {
    if (!frame.current) return;
    frame.current.style.transform = `translate3d(${Math.round(next.x)}px, ${Math.round(next.y)}px, 0)`;
  }, []);
  const startDrag = useWindowDrag(windowOffset, {
    onStart: () => setDragging(true),
    onMove: applyOffset,
    onEnd: () => setDragging(false),
  });

  useEffect(() => {
    const before = document.activeElement;
    frame.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      windowOffset.x = 0;
      windowOffset.y = 0;
      if (before instanceof HTMLElement) before.focus();
    };
  }, [onClose]);

  return (
    <div ref={frame} data-modal role="dialog" aria-label={rovers.title} tabIndex={-1} className="rovers">
      <header data-panel-drag data-dragging={dragging} onPointerDown={startDrag} className="rovers-bar">
        <h2 className="type-heading">{rovers.title}</h2>
        <Button onClick={onClose}>{rovers.close}</Button>
      </header>
      <DriftRun />
      <p className="rovers-tribute type-ui">{rovers.tribute}</p>
    </div>
  );
}

export function LostView() {
  const { language, lost } = useCopy();
  /** Clicks into the shadow needed to shake the game loose: one after the last answer. */
  const enough = lost.answers.length + 1;
  const [clicks, setClicks] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const playing = clicks >= enough;

  const poke = useCallback(() => setClicks((count) => Math.min(count + 1, enough)), [enough]);
  const reveal = useCallback(() => setDrawn(true), []);
  const close = useCallback(() => setClicks(0), []);

  return (
    <main className="lost">
      <LostScene onHoleClick={poke} onReady={reveal} />
      <div className="lost-veil" data-lifted={drawn} />
      <div className="lost-shade" />

      <p className="lost-mark type-ui">
        <TextLink href={starPath(StarId.Sirius, language)} className="min-h-11 items-center gap-3">
          <span className="inline-flex items-center gap-3">
            <Mark size={15} className="shrink-0" />
            {PROFILE.name}
          </span>
        </TextLink>
      </p>

      <div className="lost-words" data-playing={playing}>
        <h1 className="lost-title type-title">
          {lost.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="lost-body type-prose">{lost.body}</p>
        <nav className="lost-ways type-ui">
          <ButtonLink href={starPath(StarId.Sirius, language)}>{lost.home}</ButtonLink>
          <TextLink href={starPath(StarId.Betelgeuse, language)} className="min-h-11">
            {lost.projects}
          </TextLink>
          <TextLink href={starPath(StarId.Canopus, language)} className="min-h-11">
            {lost.contact}
          </TextLink>
        </nav>
        <p className="lost-answer type-ui" aria-live="polite">
          {playing ? "" : (lost.answers[clicks - 1] ?? "")}
        </p>
      </div>

      <p className="lost-year type-ui">
        {lost.frame} <b>{lost.year}</b>
      </p>

      {playing ? <Rovers onClose={close} /> : null}
    </main>
  );
}
