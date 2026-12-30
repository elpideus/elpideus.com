"use client";

/**
 * Trajectory: the years are the structure and the text hangs off them.
 *
 * Engineering and video happened to the same person in the same years, so they are
 * two tracks of one recording and the switch changes which one is heard. The year
 * being read is lit and the others wait, whichever build is doing the scrolling.
 */

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { Heading } from "@/components/ui/Heading";
import { InlineLink } from "@/components/ui/primitives";
import { Track, type JourneyEntry } from "@/lib/content/journey";
import { lerp } from "@/lib/three/math";

/**
 * Where in the view the eye is, as a share of its height: near the top when the list
 * has just been opened, near the bottom at its end, so the first and the last year
 * both get their turn.
 */
const READING_FROM = 0.42;
const READING_TO = 0.82;

/** The year at the reading line, for whichever ancestor is doing the scrolling. */
function yearInView(list: HTMLElement): string | undefined {
  const scroller = list.closest("[data-native-scroll]") ?? document.documentElement;
  const room = scroller.scrollHeight - scroller.clientHeight;
  const progress = room > 0 ? scroller.scrollTop / room : 0;
  const line = window.innerHeight * lerp(READING_FROM, READING_TO, progress);
  const entries = [...list.children] as HTMLElement[];
  const passed = entries.filter((entry) => entry.getBoundingClientRect().top <= line);
  return (passed.at(-1) ?? entries[0])?.dataset.year;
}

function Entry({ entry, active }: { entry: JourneyEntry; active: boolean }) {
  const { trajectory } = useCopy();
  return (
    <li
      data-year={entry.year}
      className="grid gap-x-8 gap-y-3 @xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <Heading
        className={clsx(
          "transition-colors duration-700 ease-expose",
          active ? "text-ink" : "text-[#8a867f]",
        )}
      >
        <span className="wide -ml-[0.04em] block text-[clamp(3.25rem,16cqi,7.5rem)] leading-[0.86] font-extralight tracking-[-0.045em]">
          {entry.year}
        </span>
        {/* A chapter of more than one year: the first is set large, the rest under it. */}
        {entry.until ? <span className="mt-3 block text-[1.0625rem]">{entry.until}</span> : null}
      </Heading>
      <div className="max-w-[62ch] space-y-2">
        <Heading below={2} className="type-heading">
          {entry.title}
        </Heading>
        <p className="type-prose">
          {entry.body}
          {entry.href ? (
            <>
              {" "}
              <InlineLink href={entry.href}>{trajectory.forum}</InlineLink>.
            </>
          ) : null}
        </p>
        <p className="text-[0.9375rem] leading-normal text-muted">
          {entry.track === Track.Engineering ? `${entry.focus}. ` : null}
          {entry.tags.join(", ")}.
        </p>
      </div>
    </li>
  );
}

export function TrajectorySection() {
  const { tracks, trajectory } = useCopy();
  const [chosen, setChosen] = useState(0);
  const { entries } = tracks[chosen];
  const [active, setActive] = useState<string>(entries[0].year);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const year = list.current && yearInView(list.current);
      if (year) setActive(year);
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(look);
    };
    // Scrolling does not bubble, but it can be caught on the way down.
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [chosen]);

  return (
    <div className="@container">
      <div className="exposes">
        <div role="group" aria-label={trajectory.tracks} className="mb-10 flex gap-7">
          {tracks.map(({ track, label, entries: next }, index) => (
            <button
              key={track}
              type="button"
              aria-pressed={index === chosen}
              onClick={() => {
                setChosen(index);
                setActive(next[0].year);
              }}
              className={clsx(
                "link type-heading min-h-11 transition-colors duration-300",
                index === chosen ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              <span>{label}</span>
            </button>
          ))}
        </div>
        <ol key={chosen} ref={list} className="space-y-16">
          {entries.map((entry) => (
            <Entry key={entry.year} entry={entry} active={entry.year === active} />
          ))}
        </ol>
      </div>
    </div>
  );
}
