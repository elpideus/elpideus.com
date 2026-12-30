"use client";

/**
 * Turns the page's own scroll into a journey, and every tap into a place on the page.
 *
 * Nine scenes lie under each other with open sky between them. While a scene is read
 * the camera stands still; the sky between two scenes is the flight, and its position
 * is the finger's, in both directions. The browser does the scrolling. This only reads
 * where it has got to, so nothing here can fight a flick.
 *
 * A tap goes the other way round: the words go dark, the page is put where it has to
 * be while nobody can see it, and the words come up when the camera has arrived. A
 * project takes the place of the whole column, which waits, hidden and laid out, to
 * be returned to at the same line.
 *
 * Everything per frame is written to `telemetry`, `reading` and a few attributes.
 * React hears about what is on the page and whether it may be read, and nothing else.
 */

import { useEffect, useLayoutEffect, type RefObject } from "react";
import { flushSync } from "react-dom";

import { useCopy } from "@/components/language/LanguageProvider";
import { JOURNEY, getStar, journeyIndexOf } from "@/lib/graph/nodes";
import type { StarId } from "@/lib/graph/types";
import { takeReturn } from "@/lib/hooks/useSteps";
import { FinalePhase, useFinale } from "@/lib/state/finale";
import { flight, subscribeFlight } from "@/lib/state/flight";
import { useGuestStar } from "@/lib/state/guestStar";
import { TravelIntent, useJourney } from "@/lib/state/journey";
import { mapView, useMap } from "@/lib/state/map";
import { telemetry } from "@/lib/state/mobile";
import { OpeningPhase, useOpening } from "@/lib/state/opening";
import { clamp, smootherstep } from "@/lib/three/math";

import { flushReading, reading } from "./reading";
import { Words, useStage } from "./stage";

/*
 * How the handheld rig cuts up the way between two stars: it stands still for the
 * first part and has arrived a little before the end. See `lib/three/handheldRig.ts`.
 */
const STANDS_FOR = 0.36;
const FLIES_FOR = 0.625;

/**
 * How far up the screen the last line of a scene has come when the camera lets go: just
 * clear of the bottom line. Any later and there is a stretch of nothing under it.
 */
const READ_BY = 0.84;
/** Shares of the flight: the old words are out by the first, the new ones in from the second. */
const WORDS_OUT = 0.27;
const WORDS_IN = 0.8;
/** The dark the words stand on goes out with them, and is there before the next ones. */
const DARK_IN = 0.55;
/**
 * The lens is stopped down while words are over the star. It closes as the title climbs
 * over it, by this share of the title's height, and opens again on the last lines, so
 * that the flight begins in a sky with its lights on.
 */
const STOPS_BY = 0.8;
const MOST_TO_STOP = 96;
const OPENS_FROM = 0.05;
const OPENS_BY = 0.26;
/** Stopped down this far, the stars need less of a dark in front of them. */
const STOPPED = 0.6;
/** The share of a flight after which the star is close enough to put its title up. */
const ARRIVED_AT = 0.86;
/** The map is still a map until the camera is nearly back. */
const OUT_OF_MAP = 0.1;

/** How far down the screen a line is put that the tab key has gone on to. */
const TAB_AT = 0.7;

/** Longer than the fade of the words in `hand.css`. */
const LEAVE_MS = 270;
/** With no frames drawn there is no arrival either, and words matter more. */
const PATIENCE_MS = 900;

/** Height of what is written along the top, in pixels. A line that has gone past it is gone. */
const TOP_EDGE = 54;
/** A finger is never perfectly still. This much down is reading on, this much up is not. */
const READING_ON = 10;
const TURNING_BACK = 4;
/**
 * Nothing recedes before the first lines of a scene have been scrolled away, nor before its
 * title has: the title's place in the top line opens the map, so there is always one way to it.
 */
const SETTLED_IN = 96;
/** How fast a flight that was scrolled is said to have been, 0 to 1. */
const SCROLL_PACE = 0.6;

enum Part {
  /** On a star, reading. */
  Scene = "scene",
  /** Between two of them. */
  Sky = "sky",
}

/** A place on the page that survives the page being laid out again. */
interface Place {
  readonly index: number;
  readonly part: Part;
  /** How far through that part, 0 to 1. */
  readonly share: number;
}

/** Where a scene lies on the page, in pixels from its top. */
interface SceneBox {
  readonly start: number;
  /** The camera lets go here. */
  readonly leave: number;
  /** The next scene starts here, or the page ends. */
  readonly next: number;
  /** Scrolled this far, its title is running under the top edge. */
  readonly under: number;
  /** And this far, it has gone past it. */
  readonly past: number;
  /** Scrolled this far, the star behind it has to be dark. */
  readonly over: number;
}

/** What the styles are told, as attributes of the root. */
enum Flag {
  Lit = "lit",
  Under = "under",
  Past = "past",
  Away = "away",
  /** Only sky behind the bottom line, so nothing there has to be covered. */
  Clear = "clear",
  /** The stars are stopped down, so the dark over them can be thinner. */
  Stopped = "stopped",
}

export interface HandParts {
  readonly root: RefObject<HTMLElement | null>;
  /** The canvas, as tall as the screen ever gets. */
  readonly sky: RefObject<HTMLElement | null>;
  /** As tall as the screen is with the browser's bars out. Holds the mark for the star. */
  readonly box: RefObject<HTMLElement | null>;
  readonly flow: RefObject<HTMLElement | null>;
  readonly column: RefObject<HTMLElement | null>;
}

type Parts = { readonly [Key in keyof HandParts]: HTMLElement };

function nearest(place: Place): number {
  return place.part === Part.Sky && place.share >= 0.5 ? place.index + 1 : place.index;
}

function hasArrived(): boolean {
  if (mapView.blend >= OUT_OF_MAP) return false;
  if (flight.to !== useJourney.getState().focus) return false;
  return flight.progress >= (flight.active ? ARRIVED_AT : 1);
}

function isOpen(): boolean {
  return useOpening.getState().phase === OpeningPhase.Open;
}

/** The map, the ending and a visitor's own star each have the screen to themselves. */
function isCovered(): boolean {
  return (
    useMap.getState().open ||
    useFinale.getState().phase !== FinalePhase.Idle ||
    useGuestStar.getState().star !== null
  );
}

/** How far a title has to climb before the star behind it is dark, in pixels. */
function stopsAfter(title: DOMRect | undefined): number {
  return title ? Math.min(title.height * STOPS_BY, MOST_TO_STOP) : MOST_TO_STOP;
}

const nothing = () => {};

class JourneyScroll {
  private readonly scenes: readonly HTMLElement[];
  private readonly resizes: ResizeObserver;
  private readonly stops: readonly (() => void)[];

  private boxes: readonly SceneBox[] = [];
  private width = 0;
  private place: Place = { index: 0, part: Part.Scene, share: 0 };
  /** Where the column was left for a project. */
  private kept: Place | null = null;

  /** The focus is changing because of the scroll, so there is nowhere to jump to. */
  private reporting = false;
  /** The page is about to be moved, so where it is now says nothing. */
  private moving = false;
  private swap = 0;
  private stopWaiting = nothing;

  private lit: HTMLElement | null = null;
  private dimmed: HTMLElement | null = null;
  private top = 0;
  private run = 0;
  private onward = false;

  /** Something stands in front of the scene, and this is what was pressed to bring it. */
  private covered = false;
  private opener: Element | null = null;

  constructor(private readonly parts: Parts) {
    this.scenes = JOURNEY.map((id) => {
      const scene = parts.column.querySelector<HTMLElement>(`[data-scene="${id}"]`);
      if (!scene) throw new Error(`no scene for ${id}`);
      return scene;
    });

    this.measure();
    this.aim();
    this.start();

    this.resizes = new ResizeObserver(this.onResize);
    this.resizes.observe(parts.box);
    this.resizes.observe(parts.flow);
    this.resizes.observe(parts.column);
    window.addEventListener("scroll", this.read, { passive: true });
    parts.column.addEventListener("focusin", this.onTab);
    this.stops = [
      useJourney.subscribe((state, before) => {
        if (state.focus !== before.focus) this.onFocus(state.focus);
      }),
      useMap.subscribe(this.onCover),
      useFinale.subscribe(this.onCover),
      useGuestStar.subscribe(this.onCover),
      useOpening.subscribe((state) => {
        // The last moment to be in the right place before anyone sees it.
        if (state.phase === OpeningPhase.Breaking) this.onResize();
      }),
    ];
    this.onCover();
  }

  dispose(): void {
    this.stops.forEach((stop) => stop());
    this.resizes.disconnect();
    window.removeEventListener("scroll", this.read);
    this.parts.column.removeEventListener("focusin", this.onTab);
    window.clearTimeout(this.swap);
    this.stopWaiting();
    this.light(null);
    this.dim(null);
  }

  /** Back to the top of a scene that is on the page already. False if it is not. */
  toStart(id: StarId): boolean {
    if (useJourney.getState().focus !== id || isCovered()) return false;
    const box = this.boxes[JOURNEY.indexOf(id)];
    if (!box) return false;
    window.scrollTo({ top: box.start, behavior: "smooth" });
    return true;
  }

  /**
   * Every scene is another length in another language. The same place in the same scene
   * stays where it is, or the page would slide under a map that is open over it and
   * end up at another star.
   */
  respeak(): void {
    const { place } = this;
    this.measure();
    if (this.moving || useStage.getState().project !== null) return;
    this.scrollTo(this.topOf(place));
    this.read();
  }

  /* --------------------------------------------------------- measuring --- */

  private measure(): void {
    const { box, column } = this.parts;
    this.width = document.documentElement.clientWidth;
    const screen = box.offsetHeight;
    const origin = column.getBoundingClientRect().top;
    const starts = this.scenes.map((scene) => scene.getBoundingClientRect().top - origin);

    this.boxes = this.scenes.map((scene, index) => {
      const start = starts[index];
      const own = scene.getBoundingClientRect().top;
      const title = scene.querySelector("[data-title]")?.getBoundingClientRect();
      const words = scene.lastElementChild?.getBoundingClientRect().bottom ?? own;
      const last = index === this.scenes.length - 1;
      return {
        start,
        leave: last ? Infinity : Math.max(start, start + words - own - READ_BY * screen),
        next: last ? start + scene.offsetHeight : starts[index + 1],
        under: start + (title ? title.top - own : 0) - TOP_EDGE,
        past: start + (title ? title.bottom - own : 0) - TOP_EDGE,
        over: start + stopsAfter(title),
      };
    });
  }

  /**
   * Tells the camera where on the canvas the star belongs. The styles know, and only
   * the browser can work their sum out, so it is read back from an element that is
   * there. The rig plans every leg again when this changes, so it only hears of changes.
   */
  private aim(): void {
    const mark = this.parts.box.firstElementChild?.getBoundingClientRect();
    const sky = this.parts.sky.getBoundingClientRect();
    if (!mark || sky.width === 0 || sky.height === 0) return;
    const x = clamp((mark.left - sky.left) / sky.width, 0, 1);
    const y = clamp((mark.top - sky.top) / sky.height, 0, 1);
    if (Math.abs(x - telemetry.focusX) > 0.0005) telemetry.focusX = x;
    if (Math.abs(y - telemetry.focusY) > 0.0005) telemetry.focusY = y;
  }

  private readonly onResize = () => {
    const turned = document.documentElement.clientWidth !== this.width;
    const { place } = this;
    this.measure();
    this.aim();
    // The same line, on a page of another width. Before anyone has come in, the type
    // may still be arriving, and the scene they asked for has to stay where it is.
    if ((turned || !isOpen()) && !this.moving && useStage.getState().project === null) {
      this.scrollTo(this.topOf(place));
    }
    this.read();
  };

  private placeAt(top: number): Place {
    let index = 0;
    while (index < this.boxes.length - 1 && top >= this.boxes[index + 1].start) index += 1;
    const { start, leave, next } = this.boxes[index];
    if (top < leave || leave >= next) {
      const span = Math.min(leave, next) - start;
      return { index, part: Part.Scene, share: span > 0 ? clamp((top - start) / span, 0, 1) : 0 };
    }
    return { index, part: Part.Sky, share: clamp((top - leave) / (next - leave), 0, 1) };
  }

  private topOf({ index, part, share }: Place): number {
    const { start, leave, next } = this.boxes[index];
    if (part === Part.Scene) return start + share * (Math.min(leave, next) - start);
    return leave + share * (next - leave);
  }

  /* ----------------------------------------------------------- reading --- */

  private readonly read = () => {
    // Turned, and not laid out yet: the scroll belongs to one width and the boxes to another.
    if (this.moving || document.documentElement.clientWidth !== this.width) return;
    const top = window.scrollY;
    this.follow(top);
    if (useStage.getState().project === null) this.readColumn(top);
    else this.readProject(top);
    flushReading();
  };

  /** Whether the hand is reading on or has turned back. */
  private follow(top: number): void {
    const moved = top - this.top;
    this.top = top;
    this.run = moved > 0 === this.run > 0 ? this.run + moved : moved;
    if (this.run > READING_ON) this.onward = true;
    else if (this.run < -TURNING_BACK) this.onward = false;
  }

  private readColumn(top: number): void {
    const place = this.placeAt(top);
    const { index, part, share } = place;
    const box = this.boxes[index];
    const last = index === this.boxes.length - 1;
    this.place = place;

    const flown = part === Part.Sky ? STANDS_FOR + FLIES_FOR * share : STANDS_FOR * share;
    telemetry.progress = last ? index : index + flown;
    reading.index = index;
    reading.through = last ? this.throughLast(top, box.start) : clamp((top - box.start) / (box.next - box.start), 0, 1);

    const leaving = part === Part.Sky;
    if (!leaving || share < WORDS_OUT) this.light(this.scenes[index]);
    else if (share >= WORDS_IN) this.light(this.scenes[index + 1]);
    else this.light(null);
    if (!leaving || share < WORDS_OUT) this.dim(this.scenes[index]);
    else this.dim(share >= DARK_IN ? this.scenes[index + 1] : null);
    const climbed = smootherstep(box.start, box.over, top);
    this.stop(leaving ? Math.min(climbed, 1 - smootherstep(OPENS_FROM, OPENS_BY, share)) : climbed);

    const here = this.lit === this.scenes[index];
    const past = here && top > box.past;
    this.flag(Flag.Under, here && top > box.under);
    // Under way no title is up, so the top line goes on saying which star is nearest.
    this.flag(Flag.Past, past || (leaving && this.lit === null));
    this.flag(Flag.Away, this.onward && !leaving && past && top > box.start + SETTLED_IN);
    this.flag(Flag.Clear, leaving && share < WORDS_IN);

    const star = JOURNEY[nearest(place)];
    if (star === useJourney.getState().focus) return;
    this.reporting = true;
    useJourney.getState().goToIndex(nearest(place), TravelIntent.Scroll, SCROLL_PACE);
    this.reporting = false;
  }

  /** The last segment is full when the page is at its end, wherever that is. */
  private throughLast(top: number, start: number): number {
    const end = document.documentElement.scrollHeight - window.innerHeight;
    return end > start ? clamp((top - start) / (end - start), 0, 1) : 1;
  }

  private readProject(top: number): void {
    const title = this.parts.flow.querySelector("[data-project] [data-title]")?.getBoundingClientRect();
    const past = title !== undefined && title.bottom < TOP_EDGE;
    this.flag(Flag.Lit, true);
    this.flag(Flag.Under, title !== undefined && title.top < TOP_EDGE);
    this.flag(Flag.Past, past);
    this.flag(Flag.Away, this.onward && past && top > SETTLED_IN);
    this.flag(Flag.Clear, false);
    this.stop(smootherstep(0, stopsAfter(title), top));
  }

  /** The tab key has gone on into a scene whose words are still out: the page goes there too. */
  private readonly onTab = (event: FocusEvent) => {
    if (this.moving || !(event.target instanceof HTMLElement)) return;
    const scene = event.target.closest<HTMLElement>("[data-scene]");
    if (!scene || scene === this.lit) return;
    const { start } = this.boxes[this.scenes.indexOf(scene)];
    const inside = event.target.getBoundingClientRect().top - scene.getBoundingClientRect().top;
    this.scrollTo(start + Math.max(inside - this.parts.box.offsetHeight * TAB_AT, 0));
    this.read();
  };

  private light(scene: HTMLElement | null): void {
    this.flag(Flag.Lit, scene !== null);
    if (this.lit === scene) return;
    this.lit?.removeAttribute("data-lit");
    scene?.setAttribute("data-lit", "true");
    this.lit = scene;
  }

  /** Takes the star down where the words of a scene are, or are about to be. */
  private dim(scene: HTMLElement | null): void {
    if (this.dimmed === scene) return;
    this.dimmed?.removeAttribute("data-dim");
    scene?.setAttribute("data-dim", "true");
    this.dimmed = scene;
  }

  /** Tells the camera how much of the stars' light the words can stand in front of. */
  private stop(share: number): void {
    telemetry.stopped = share;
    this.flag(Flag.Stopped, share > STOPPED);
  }

  private flag(name: Flag, on: boolean): void {
    const { dataset } = this.parts.root;
    const value = String(on);
    if (dataset[name] !== value) dataset[name] = value;
  }

  /* ------------------------------------------------------------ moving --- */

  /** The opening has put the star of the address into the store before this is mounted. */
  private start(): void {
    const { focus } = useJourney.getState();
    const inProject = getStar(focus).parent !== undefined;
    const index = Math.max(journeyIndexOf(getStar(focus).parent ?? focus), 0);
    const atStart: Place = { index, part: Part.Scene, share: 0 };

    // The camera begins on the star that this names, so it has to be right before a frame is drawn.
    telemetry.progress = index;
    this.place = atStart;
    this.kept = inProject ? atStart : null;
    this.light(this.scenes[index]);
    this.dim(this.scenes[index]);
    useStage.setState({ project: inProject ? focus : null, words: Words.Lit });
    this.scrollTo(inProject ? 0 : this.boxes[index].start);
    this.read();
  }

  private readonly onFocus = (focus: StarId) => {
    if (this.reporting) return;
    const returned = takeReturn();
    // Nobody has seen anything yet, so there is nothing to fly away from.
    if (!isOpen()) {
      this.start();
      return;
    }
    this.moving = true;
    this.darken();
    // The camera leaves at once. The page follows when the words have gone out.
    telemetry.progress = Math.max(journeyIndexOf(getStar(focus).parent ?? focus), 0);
    window.clearTimeout(this.swap);
    this.swap = window.setTimeout(() => this.put(focus, returned), LEAVE_MS);
  };

  /** Puts a star's words on the page, in the dark. */
  private put(focus: StarId, returned: number | null): void {
    const project = getStar(focus).parent === undefined ? null : focus;
    if (project !== null && useStage.getState().project === null) this.kept = this.placeAt(window.scrollY);

    // At once, because the page has to have its new height before it can be scrolled.
    flushSync(() => useStage.setState({ project }));

    if (project !== null) this.scrollTo(returned ?? 0);
    else {
      const index = JOURNEY.indexOf(focus);
      const { kept } = this;
      this.kept = null;
      this.measure();
      const back = kept !== null && nearest(kept) === index ? this.topOf(kept) : this.boxes[index].start;
      this.scrollTo(returned ?? back);
    }

    this.moving = false;
    this.read();
    this.await(this.sayWhere);
  }

  private scrollTo(top: number): void {
    window.scrollTo({ top, behavior: "instant" });
    this.top = window.scrollY;
    this.run = 0;
    this.onward = false;
  }

  /** Something has come to stand in front of the scene, or has gone again. */
  private readonly onCover = () => {
    const covered = isCovered();
    if (covered === this.covered) return;
    this.covered = covered;
    if (covered) {
      this.opener = document.activeElement;
      this.darken();
      return;
    }
    // Going somewhere else already, and that lights the words when it gets there. A star
    // picked on the map comes just after this, and takes over in the same way.
    if (this.moving) return;
    const { opener } = this;
    this.await(() => {
      if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) {
        opener.focus({ preventScroll: true });
      } else this.sayWhere();
    });
  };

  /* ------------------------------------------------------------- words --- */

  private darken(): void {
    this.stopWaiting();
    if (useStage.getState().words !== Words.Dark) useStage.setState({ words: Words.Dark });
  }

  /** Lights the words when the camera has got to what they are about. */
  private await(then: () => void): void {
    this.stopWaiting();
    if (isCovered()) return;
    const arrive = () => {
      this.stopWaiting();
      flushSync(() => useStage.setState({ words: Words.Lit }));
      then();
    };
    const { travelEnd } = useJourney.getState();
    const timer = window.setTimeout(arrive, Math.max(travelEnd - performance.now(), 0) + PATIENCE_MS);
    const stop = subscribeFlight(() => {
      if (hasArrived()) arrive();
    });
    this.stopWaiting = () => {
      window.clearTimeout(timer);
      stop();
      this.stopWaiting = nothing;
    };
  }

  /** Whoever is listening rather than looking is told where they are now. */
  private readonly sayWhere = () => {
    if (document.activeElement?.closest("[data-sound-control], dialog")) return;
    const { project } = useStage.getState();
    const scene = project === null ? this.scenes[nearest(this.place)] : this.parts.flow;
    const title = scene.querySelector<HTMLElement>(project === null ? "[data-title]" : "[data-project] [data-title]");
    title?.focus({ preventScroll: true });
  };
}

let engine: JourneyScroll | null = null;

/**
 * For a link to the scene one is already in: goes back up to its title. Returns false
 * when there is a flight to make instead, which is the link's own business.
 */
export function scrollToScene(id: StarId): boolean {
  return engine?.toStart(id) ?? false;
}

export function useJourneyScroll({ root, sky, box, flow, column }: HandParts): void {
  const copy = useCopy();

  // Before the new words are painted. The first time there is no engine yet, and nothing to keep.
  useLayoutEffect(() => engine?.respeak(), [copy]);

  /*
   * Not a layout effect: those run before any other, and the opening puts the star of
   * the address into the store in an effect of its own, which has to have happened.
   */
  useEffect(() => {
    const parts = {
      root: root.current,
      sky: sky.current,
      box: box.current,
      flow: flow.current,
      column: column.current,
    };
    if (!parts.root || !parts.sky || !parts.box || !parts.flow || !parts.column) return;

    // The browser would put a reload where it was before there was a page of that height.
    const { scrollRestoration } = window.history;
    window.history.scrollRestoration = "manual";
    engine = new JourneyScroll(parts as Parts);
    return () => {
      engine?.dispose();
      engine = null;
      window.history.scrollRestoration = scrollRestoration;
    };
  }, [root, sky, box, flow, column]);
}
