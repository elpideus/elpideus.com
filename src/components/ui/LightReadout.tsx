"use client";

/**
 * "Light from around 1480": the year in the corner of both builds, and the only number on
 * the site that moves.
 *
 * The words around the figures change with the star, and with the language, and either can
 * happen while the year is rolling. So what is written is kept as a year and the way it is
 * said, never as text, and a new language only says the same thing again. Nothing in here
 * goes through React state: this is written up to once a frame.
 */

import { useEffect, useLayoutEffect, useRef } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import type { Copy } from "@/lib/content/copy";
import { YearKind } from "@/lib/content/starlight";
import type { StarId } from "@/lib/graph/types";
import { useToday } from "@/lib/hooks/useToday";

/** Years before this are said as a distance instead, and cannot be rolled through. */
const EARLIEST = 100;

/** Every figure in a cell of its own, so the year holds its place while it rolls. */
function setFigures(element: HTMLElement, text: string): void {
  if (!/^\d+$/.test(text)) {
    element.textContent = text;
    return;
  }
  if (element.children.length !== text.length) {
    element.replaceChildren(
      ...[...text].map(() => {
        const cell = document.createElement("span");
        cell.className = "digit";
        return cell;
      }),
    );
  }
  [...element.children].forEach((cell, place) => {
    if (cell.textContent !== text[place]) cell.textContent = text[place];
  });
}

export class LightWriter {
  private readonly parts: readonly Element[];
  private copy: Copy;
  private today: Date;
  private kind = YearKind.Exact;
  private value: number | null = null;

  constructor(line: HTMLElement, copy: Copy, today: Date) {
    this.parts = [...line.children];
    this.copy = copy;
    this.today = today;
  }

  /** The same year in other words. */
  speak(copy: Copy, today: Date): void {
    this.copy = copy;
    this.today = today;
    this.draw();
  }

  /** A star to stand still on. */
  rest(id: StarId): void {
    const { kind, value } = this.copy.light.figures(id, this.today);
    this.write(value, kind);
  }

  /**
   * A year on the way to one. Nobody rolls through "2,000 years ago", so between two
   * stars that one is a year like the others.
   */
  roll(year: number, kind: YearKind): void {
    this.write(Math.round(year), kind === YearKind.Ago ? YearKind.Exact : kind);
  }

  /** Where the figures stand with a star in view, and how they are said there. */
  stand(id: StarId): { readonly year: number; readonly kind: YearKind } {
    const { kind, value } = this.copy.light.figures(id, this.today);
    return { year: kind === YearKind.Ago ? EARLIEST : value, kind };
  }

  /** How the year is being said at the moment. */
  get said(): YearKind {
    return this.kind;
  }

  private write(value: number, kind: YearKind): void {
    if (value === this.value && kind === this.kind) return;
    this.value = value;
    this.kind = kind;
    this.draw();
  }

  private draw(): void {
    if (this.value === null) return;
    const { light, before, after } = this.copy.light.readout[this.kind];
    const [lightPart, beforePart, figures, afterPart] = this.parts;
    lightPart.textContent = light;
    beforePart.textContent = before;
    setFigures(
      figures as HTMLElement,
      this.kind === YearKind.Ago ? this.copy.number(this.value) : String(this.value),
    );
    afterPart.textContent = after;
  }
}

export interface LightReadoutProps {
  readonly className: string;
  /** For the first words, which are quieter than the year. */
  readonly lightClassName: string;
  /** Moves the year for as long as it is on screen. The same function every time. */
  readonly drive: (writer: LightWriter) => () => void;
}

export function LightReadout({ className, lightClassName, drive }: LightReadoutProps) {
  const copy = useCopy();
  const today = useToday();
  const line = useRef<HTMLParagraphElement>(null);
  const writer = useRef<LightWriter>(null);

  // Before the first frame of `drive`, and in the same paint as every other word.
  useLayoutEffect(() => {
    if (!line.current) return;
    if (writer.current) writer.current.speak(copy, today);
    else writer.current = new LightWriter(line.current, copy, today);
  }, [copy, today]);

  useEffect(() => (writer.current ? drive(writer.current) : undefined), [drive]);

  // The line under every title says the same in words, so this one is only for looking at.
  return (
    <p ref={line} className={className} aria-hidden="true">
      <span className={lightClassName} data-spoken="">
        {copy.light.readout[YearKind.Exact].light}
      </span>
      <span data-spoken="" />
      <span />
      <span data-spoken="" />
    </p>
  );
}
