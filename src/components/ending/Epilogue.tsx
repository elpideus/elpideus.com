"use client";

/**
 * Everything that comes after the map: the ending, and a visitor's own star.
 *
 * This is the small part that is always loaded, on both builds. It fetches the ending
 * when the last scene comes into view, and the stars when somebody is about to ask for
 * one, so that neither costs anything on the way in. It also owns what the two of them
 * need from the page around them: the browser's Back button, the focus, and which way
 * the camera is looking.
 */

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import "./aside.css";

import { rememberWayBack, useYourStar, yourStarView } from "@/components/your-star/view";
import { StarId } from "@/lib/graph/types";
import { FinalePhase, useFinale } from "@/lib/state/finale";
import { useGuestStar } from "@/lib/state/guestStar";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { OpeningPhase, useOpening } from "@/lib/state/opening";

import { useEndingHistory } from "./useEndingHistory";

const loadYourStar = () => import("@/components/your-star/YourStar");

const Ending = dynamic(() => import("./Ending").then((module) => module.Ending), { ssr: false });
const YourStar = dynamic(() => loadYourStar().then((module) => module.YourStar), { ssr: false });

/**
 * Hands the focus back to whatever started the ending. The desktop overlay does this
 * for its own scenes as well, and more precisely, so this only steps in when nobody has.
 */
function useFocusReturn(): void {
  useEffect(() => {
    let opener: Element | null = null;
    return useFinale.subscribe((state, previous) => {
      const was = previous.phase !== FinalePhase.Idle;
      const is = state.phase !== FinalePhase.Idle;
      if (is === was) return;
      if (is) {
        opener = document.activeElement;
        return;
      }
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => {
          const lost = !document.activeElement || document.activeElement === document.body;
          if (lost && opener instanceof HTMLElement && opener.isConnected) {
            opener.focus({ preventScroll: true });
          }
        }),
      );
    });
  }, []);
}

/** Points the camera at the star in the address, or gives the sky back when there is none. */
function useGuest(slug: string | null): void {
  const star = useYourStar((state) => (slug ? state.known.get(slug) : undefined));
  useEffect(() => {
    if (star) useGuestStar.getState().show(star);
    else useGuestStar.getState().hide();
  }, [star]);
}

/**
 * Somebody who comes straight to the question sees the whole constellation behind it.
 * From the credits it is asked in the dark, and from the map the map is there already.
 * Not on touch: there the map is a step in the browser's history, and Back would close
 * the sky behind the question before it left the question.
 */
function useSkyBehindQuestion(open: boolean, asking: boolean): void {
  const opened = useOpening((state) => state.phase === OpeningPhase.Open);
  const ending = useFinale((state) => state.phase !== FinalePhase.Idle);
  const pulledBack = useRef(false);

  useEffect(() => {
    if (!asking || !opened || ending || useMap.getState().open) return;
    pulledBack.current = true;
    useMap.getState().setOpen(true);
  }, [asking, opened, ending]);

  useEffect(() => {
    if (open || !pulledBack.current) return;
    pulledBack.current = false;
    useMap.getState().setOpen(false);
  }, [open]);
}

/** True once something has been true. For parts that are fetched once and then kept. */
function useEver(now: boolean): boolean {
  const [ever, setEver] = useState(now);
  if (now && !ever) setEver(true);
  return ever || now;
}

export interface EpilogueProps {
  readonly handheld: boolean;
}

export function Epilogue({ handheld }: EpilogueProps) {
  const path = usePathname();
  const { open, slug } = yourStarView(path);
  const phase = useFinale((state) => state.phase);
  const lastScene = useJourney((state) => state.focus === StarId.Canopus);

  useEndingHistory();
  useFocusReturn();
  useGuest(slug);
  useSkyBehindQuestion(open, open && slug === null && !handheld);

  const before = useRef(open);
  useEffect(() => {
    // Here through a link on the site, which the router followed without a word about it.
    if (open && !before.current) rememberWayBack();
    before.current = open;
  }, [open]);

  useEffect(() => {
    if (phase === FinalePhase.Black) void loadYourStar();
  }, [phase]);

  const staged = useEver(lastScene || phase !== FinalePhase.Idle);
  const asked = useEver(open);
  /** The site has been in view, so there is something to go back to. */
  const inside = useEver(!open);

  return (
    <>
      {staged ? <Ending covered={open} /> : null}
      {asked ? <YourStar open={open} slug={slug} inside={inside} /> : null}
    </>
  );
}
