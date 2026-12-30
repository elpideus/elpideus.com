/**
 * Runs the opening from first paint to the moment the loader is gone.
 *
 * It follows the real loading progress and never shows more than that. Then it waits
 * for the visitor: the click that opens the site is the one that lets it be heard.
 * Asking before everything is in counts, and the site opens the moment it can. It can
 * be opened after eight seconds no matter what is still missing, because nothing is
 * worth being locked out for.
 */

import { igniteAt } from "@/lib/audio/controls";
import { Cue } from "@/lib/audio/cues";
import { fetchAhead } from "@/lib/audio/sampler";
import type { StarId } from "@/lib/graph/types";
import { readAnchor, subscribeAnchors } from "@/lib/state/anchors";
import { flight } from "@/lib/state/flight";
import { useJourney } from "@/lib/state/journey";
import { OpeningPhase, loadProgress, useOpening } from "@/lib/state/opening";

import { closingCourse, followCourse, type Course, type Point } from "./course";
import { Eclipse, FULL_BREAK, SHORT_BREAK, type BreakTiming } from "./eclipse";
import { enter, prefersSound } from "./enter";
import { Answer, closeGate } from "./gate";

/** Seconds a first visit spends under the eclipse before the ring may close. */
const LEAST_SECONDS = 1.45;
/** Seconds after which the ring closes with whatever has loaded, so that nobody is kept out. */
const PATIENCE_SECONDS = 7.4;
/** Least time on screen after hydration, so a slow start does not end in a cut. */
const GRACE_SECONDS = 0.9;
/** When a browser that has made no progress is asked whether it can draw at all. */
const CHECK_SECONDS = 2.5;

/** How long closing the ring takes: longer the more of it is left, never abrupt. */
const CLOSE_SECONDS = { least: 0.42, perShare: 0.55 } as const;
const CLOSE_SHORT_SECONDS = { least: 0.2, perShare: 0.25 } as const;

/** The light sets off after this long even if its pictures have not come. */
const LIGHT_PATIENCE_MS = 1200;

/** Progress is read this often. It has no event of its own. */
const LOOK_EVERY_MS = 60;
/** Smaller steps than this are not worth a new course. */
const WORTH_A_COURSE = 0.004;

const SEEN_KEY = "elpideus.opening.seen";

export interface OpeningSetting {
  readonly root: HTMLElement;
  /** The star the visitor is about to see. */
  readonly star: StarId;
  /** True for a link straight to a scene, which gets the short version. */
  readonly direct: boolean;
  /** Called once the last frame of it has left the screen. */
  readonly onGone: () => void;
}

function seenThisVisit(): boolean {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "true");
  } catch {
    // Without storage it simply plays again.
  }
}

function canDraw(): boolean {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

/** When the visitor first saw anything, in milliseconds since the page was asked for. */
function firstPaint(): number {
  const [paint] = performance.getEntriesByName("first-contentful-paint");
  return paint ? paint.startTime : performance.now();
}

export class Conductor {
  private readonly eclipse: Eclipse;
  private readonly short: boolean;
  private readonly stops: (() => void)[] = [];
  private openGate = () => {};
  private readonly mounted = performance.now();
  /** Start of the part the visitor could see. A tab opened behind another waits. */
  private shownAt: number;
  private course: Course = followCourse({ at: 0, speed: 0 }, 0);
  private courseAt = performance.now();
  private target = 0;
  private hurried = false;
  private closing = false;
  /** When the ring closes, on the page's clock. */
  private closesAt = 0;
  private waiting = false;
  private ignited = false;
  private checked = false;
  private done = false;

  constructor(private readonly setting: OpeningSetting) {
    this.short = setting.direct || seenThisVisit();
    this.eclipse = new Eclipse(setting.root);
    this.shownAt = document.hidden ? Infinity : firstPaint();
  }

  start(): void {
    this.openGate = closeGate((answer) => {
      if (answer === Answer.Stir) {
        if (this.waiting) this.eclipse.stir();
      } else enter(answer === Answer.Enter && prefersSound());
    });
    this.stops.push(useOpening.subscribe((state, before) => {
      if (state.asked && !before.asked) this.onAsked();
    }));
    this.hurried = useOpening.getState().asked;
    this.stops.push(subscribeAnchors(this.align));
    const late = new Promise<void>((resolve) => window.setTimeout(resolve, LIGHT_PATIENCE_MS));
    void Promise.race([this.eclipse.develop(), late]).then(() => {
      if (this.done) return;
      const timer = window.setInterval(this.look, LOOK_EVERY_MS);
      this.stops.push(() => window.clearInterval(timer));
      this.look();
    });
    document.addEventListener("visibilitychange", this.look);
    this.stops.push(() => document.removeEventListener("visibilitychange", this.look));
  }

  dispose(): void {
    this.done = true;
    this.openGate();
    for (const stop of this.stops.splice(0)) stop();
    this.eclipse.dispose();
  }

  /**
   * The eclipse sits where the real star is going to be, from the first frame that says
   * where. A star being flown to says where it is, which is not the same.
   */
  private readonly align = () => {
    if (flight.active) return;
    const anchor = readAnchor(this.setting.star);
    if (anchor?.visible) this.eclipse.align(anchor);
  };

  /** They want to come in, whether or not there is anything to see yet. */
  private onAsked(): void {
    this.hurried = true;
    if (this.waiting) {
      this.ignite(performance.now());
      void this.break();
    } else if (this.closing) this.ignite(this.closesAt);
    else this.look();
  }

  /** The one sound that has to be on time to the frame: it blooms on the flare. */
  private ignite(breaksAt: number): void {
    if (this.ignited) return;
    this.ignited = true;
    void igniteAt(breaksAt + this.timing.flare * 1000);
  }

  private get timing(): BreakTiming {
    return this.short ? SHORT_BREAK : FULL_BREAK;
  }

  private get now(): Point {
    return this.course.sample((performance.now() - this.courseAt) / 1000);
  }

  private readonly look = () => {
    if (this.closing || this.done || document.hidden) return;
    const now = performance.now();
    if (this.shownAt === Infinity) this.shownAt = now;
    const shown = (now - this.shownAt) / 1000;

    const patient = shown < PATIENCE_SECONDS || now - this.mounted < GRACE_SECONDS * 1000;
    const real = patient ? loadProgress() : 1;
    if (!patient) this.hurried = true;
    if (real === 0 && !this.checked && shown > CHECK_SECONDS) {
      this.checked = true;
      if (!canDraw()) {
        this.close(shown);
        return;
      }
    }
    if (real >= 1) this.close(shown);
    else if (real - this.target > WORTH_A_COURSE) {
      this.target = real;
      this.take(followCourse(this.now, real));
    }
  };

  private take(course: Course): void {
    this.course = course;
    this.courseAt = performance.now();
    this.eclipse.follow(course);
  }

  /** Everything is in. The ring closes, and then it is up to the visitor. */
  private close(shown: number): void {
    this.closing = true;
    const from = this.now;
    const quick = this.short || this.hurried;
    const pace = quick ? CLOSE_SHORT_SECONDS : CLOSE_SECONDS;
    const natural = pace.least + pace.perShare * (1 - from.at);
    const seconds = quick ? natural : Math.max(natural, LEAST_SECONDS - shown);
    this.take(closingCourse(from, seconds));
    this.closesAt = performance.now() + seconds * 1000;

    const { asked } = useOpening.getState();
    if (asked) this.ignite(this.closesAt);
    // There is only one thing left to load, and the click will want it at once.
    else if (prefersSound()) fetchAhead(Cue.Ignite);

    const timer = window.setTimeout(() => {
      if (this.done) return;
      if (useOpening.getState().asked) void this.break();
      else this.wait();
    }, seconds * 1000);
    this.stops.push(() => window.clearTimeout(timer));
  }

  private wait(): void {
    this.waiting = true;
    this.eclipse.hold();
    useOpening.getState().setReady();
  }

  private async break(): Promise<void> {
    this.waiting = false;
    // An engine that gave up on something would otherwise keep the site closed.
    useJourney.getState().markReady();
    this.align();
    // A page with the name already in its place takes it over without a blink.
    const heir = document.querySelector("[data-name-successor]") !== null;
    this.setting.root.dataset.heir = String(heir);
    this.setting.root.dataset.pace = this.short ? "short" : "full";
    useOpening.getState().setPhase(OpeningPhase.Breaking);
    this.openGate();

    await this.eclipse.break(this.timing).catch(() => undefined);
    if (this.done) return;
    markSeen();
    useOpening.getState().setPhase(OpeningPhase.Open);
    this.setting.onGone();
  }
}
