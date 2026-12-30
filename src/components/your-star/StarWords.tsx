"use client";

/**
 * What is said about a star, beside it, in the same place and voice as a scene.
 *
 * There are two readers. One has just given a year and is told what this star has to
 * do with it. The other followed a link and knows nothing at all, so they get one
 * sentence that stands on its own, and are asked for a year of their own.
 */

import type { CSSProperties } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { Button, ButtonTone, InlineLink } from "@/components/ui/primitives";
import type { YourStar } from "@/lib/content/yourStars";
import { useToday } from "@/lib/hooks/useToday";
import { yourStarPath } from "@/lib/seo/routes";
import {
  StarMatchKind,
  isNakedEye,
  risesOverOstuni,
  yearLightArrives,
  yearLightLeft,
} from "@/lib/yourStar";

import { Portfolio, followed } from "./Portfolio";
import { SendStar } from "./SendStar";
import { askBirthYear, showStar, type Answer } from "./view";

export enum WordsState {
  /** In place, waiting for the star to stand in its own. */
  Waiting = "waiting",
  Shown = "shown",
  Leaving = "leaving",
}

/** The other stars whose light set off in the same year, as a sentence. */
function Others({ stars }: { readonly stars: readonly YourStar[] }) {
  const { language, yourStar } = useCopy();
  const { before, between, last, after } = yourStar.others;
  return (
    <p className="type-prose">
      {before}
      {stars.map((star, i) => (
        <span key={star.slug}>
          {i === 0 ? null : i === stars.length - 1 ? last : between}
          <InlineLink href={yourStarPath(language, star.slug)} onClick={followed(() => showStar(star))}>
            {yourStar.nameOf(star)}
          </InlineLink>
        </span>
      ))}
      {after}
    </p>
  );
}

/** For whoever gave a year. */
function Found({ star, answer, now }: { readonly star: YourStar; readonly answer: Answer; readonly now: Date }) {
  const { yourStar } = useCopy();
  const { kind, birthYear } = answer;
  const sight = yourStar.sightLine(star, isNakedEye(star), risesOverOstuni(star));

  if (kind === StarMatchKind.TooYoung) {
    return (
      <>
        <p className="type-lead">{yourStar.stillOnItsWayLine(star, birthYear)}</p>
        <p className="type-prose">{sight}</p>
      </>
    );
  }

  const others = answer.stars.filter(({ slug }) => slug !== star.slug);
  const apology =
    kind === StarMatchKind.Nearest
      ? yourStar.nearest
      : kind === StarMatchKind.Farther
        ? yourStar.farther
        : null;
  return (
    <>
      <p className="type-lead">{yourStar.yourLightLine(star, yearLightLeft(star, now), birthYear)}</p>
      <p className="type-prose">
        {apology ? `${apology} ` : null}
        {sight} {yourStar.arrives(yearLightArrives(star, now))}
      </p>
      {others.length > 0 ? <Others stars={others} /> : null}
    </>
  );
}

/** How wide a letter of a title is at the most, against its size. */
const LETTER = 0.57;

function longestWord(name: string): number {
  return Math.max(...name.split(" ").map((word) => word.length));
}

export interface StarWordsProps {
  readonly star: YourStar;
  /** What the sky answered, if this star was part of the answer. */
  readonly answer: Answer | null;
  readonly state: WordsState;
  /** The visitor was on the site before they were here. */
  readonly inside: boolean;
}

export const STAR_NAME_ID = "your-star-name";

export function StarWords({ star, answer, state, inside }: StarWordsProps) {
  const { yourStar } = useCopy();
  const now = useToday();
  const name = yourStar.nameOf(star);
  const fit = { "--letters": longestWord(name) * LETTER } as CSSProperties;

  return (
    <div className="scene" data-state={state} inert={state !== WordsState.Shown}>
      <div className="scene-scroll" data-native-scroll="" tabIndex={-1}>
        <h1 id={STAR_NAME_ID} tabIndex={-1} className="type-title scene-title star-name" style={fit}>
          {name}
        </h1>
        <div className="exposes star-words">
          {answer ? (
            <Found star={star} answer={answer} now={now} />
          ) : (
            <p className="type-lead">{yourStar.arrivalLine(star, yearLightLeft(star, now))}</p>
          )}
          <div className="star-actions">
            {answer ? (
              <>
                <SendStar star={star} />
                <button type="button" className="link type-ui min-h-11" onClick={askBirthYear}>
                  <span>{yourStar.again}</span>
                </button>
              </>
            ) : (
              <Button tone={ButtonTone.Solid} onClick={askBirthYear}>
                {yourStar.findYours}
              </Button>
            )}
          </div>
          {inside ? null : <Portfolio />}
        </div>
      </div>
    </div>
  );
}
