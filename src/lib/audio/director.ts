"use client";

/**
 * Decides what is heard, by watching what happens.
 *
 * Components do not call for sounds. They change state, as they would have to
 * anyway, and this listens: a flight begins, the map opens, the tab goes to the
 * background, the ending starts. That keeps every decision about sound in one file
 * and means a new way of starting a flight already sounds right.
 */

import { CREDITS } from "@/lib/content/credits";
import { JOURNEY } from "@/lib/graph/nodes";
import type { StarId } from "@/lib/graph/types";
import { readAnchor } from "@/lib/state/anchors";
import { FinalePhase, subscribeFinale, useFinale } from "@/lib/state/finale";
import { subscribeFlight, type FlightSignal } from "@/lib/state/flight";
import { subscribeGuestStar, useGuestStar } from "@/lib/state/guestStar";
import { useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";
import { ageOfLight } from "@/lib/three/lightAge";

import { turnSoundOff, turnSoundOn } from "./controls";
import { Cue } from "./cues";
import { engine, type Playing } from "./engine";
import { isDucked } from "./media";
import { PASSES } from "./passes";
import { sfx } from "./sfx";
import { SoundStatus, useSound } from "./store";

/**
 * Corner of the low-pass on the music, in hertz. The score has almost nothing above
 * 800, so this sits right in the middle of it: at rest the music is behind a door,
 * at speed the door opens. Older light is heard through a thicker one. Small
 * speakers cannot play what is left below, so theirs stays further open.
 */
const REST_NEW = 760;
const REST_OLD = 500;
const HANDHELD_OPENING = 1.8;
const AT_SPEED = 5200;
/** How much quieter the score is behind the oldest light. */
const OLD_LEVEL = 0.84;
const TONE_EVERY_MS = 90;

/** Where in a flight the pass-by is loudest: when the camera is fastest. */
const PASS_AT = 0.5;
/** A scrubbed flight on a phone counts once it is this fast. */
const SCRUB_SPEED = 0.28;
/** Progress at which the star has all but filled its place, and the arrival is heard. */
const LANDS_AT = 0.93;
const ARRIVAL_REST_MS = 1100;
/** The finale is fetched this many scenes before the last one. */
const NEAR_THE_END = 1;
/** Seconds the ending's sound may drift from its picture before it is moved. */
const JUMP = 0.5;
/** Seconds before a star goes by that its sound is set going. Longer than any of them takes to rise. */
const PASS_AHEAD = 2.6;
/** One that is nearer than this when the sound comes on would start as a bang, so it goes by unheard. */
const PASS_TOO_NEAR = 1;
/** How far to the side of the head a star beside the camera is heard. */
const PASS_WIDTH = 0.85;
const PASS_CUT = 0.6;
/** Seconds into the turn towards a visitor's star at which it is fastest. */
const TURN_PEAK = 0.9;

const TOUCHABLE = "a[href], button:not([disabled]), summary, [role='button'], [role='tab'], [role='option']";

function seconds(milliseconds: number): number {
  return milliseconds / 1000;
}

/** What a flight sounds like, from the moment it starts until the star is there. */
class FlightSound {
  private passing: Playing | null = null;
  private wasActive = false;
  private to: StarId | null = null;
  private landed = true;
  private heard = false;
  private lastArrival = -Infinity;

  follow(signal: FlightSignal): void {
    const { active, to, progress, speed, turn } = signal;
    const begins = active && (!this.wasActive || to !== this.to);
    if (begins) {
      this.passing?.stop(0.3);
      this.passing = null;
      this.landed = false;
      this.heard = false;
    }

    if (active && !this.heard) this.pass(signal);
    this.passing?.shape(0.55 + 0.45 * speed, turn * 0.8);

    const now = performance.now();
    if (active && !this.landed && progress >= LANDS_AT) {
      this.landed = true;
      if (now - this.lastArrival > ARRIVAL_REST_MS) sfx.play(Cue.Arrive);
      this.lastArrival = now;
    }
    if (!active && this.wasActive) this.passing = null;
    this.wasActive = active;
    this.to = to;
  }

  private pass({ speed, turn }: FlightSignal): void {
    const { travelStart, travelEnd } = useJourney.getState();
    const now = performance.now();
    const timed = travelEnd > now && now - travelStart < 400;
    // A timed flight says when it will be fastest. A scrubbed one is fast when it is fast.
    if (!timed && speed < SCRUB_SPEED) return;
    this.heard = true;
    const peakIn = timed
      ? Math.max(seconds(travelStart + (travelEnd - travelStart) * PASS_AT - now), 0.1)
      : 0.35;
    this.passing = sfx.play(Cue.Flight, { peakIn, pan: turn * 0.8, level: 0.7 });
  }
}

function followScene(handheld: boolean): () => void {
  const flights = new FlightSound();
  let tonedAt = -Infinity;

  return subscribeFlight((signal) => {
    if (useSound.getState().status !== SoundStatus.On) return;
    flights.follow(signal);

    const now = performance.now();
    if (now - tonedAt < TONE_EVERY_MS) return;
    tonedAt = now;
    const age = ageOfLight(signal.progress < 0.5 ? signal.from : signal.to);
    const rest = REST_NEW * (REST_OLD / REST_NEW) ** age * (handheld ? HANDHELD_OPENING : 1);
    engine()?.setTone({
      cutoff: rest * (AT_SPEED / rest) ** signal.speed,
      level: 1 + (OLD_LEVEL - 1) * age,
    });
  });
}

/** The stars the ending falls past, each heard from the side on which it goes by. */
class PassingSound {
  private readonly heard: { readonly star: StarId; readonly level: number; readonly playing: Playing }[] = [];
  private next = 0;

  /** Finds its place again, at the start or after the clock has jumped. */
  seek(elapsed: number): void {
    this.hush();
    const next = PASSES.findIndex(({ at }) => at > elapsed + PASS_TOO_NEAR);
    this.next = next < 0 ? PASSES.length : next;
  }

  follow(elapsed: number, latency: number): void {
    const due = PASSES[this.next];
    if (due && elapsed >= due.at - PASS_AHEAD - latency) {
      const { star, at, level } = due;
      const playing = sfx.play(Cue.Pass, { take: this.next, peakIn: at - elapsed - latency, level });
      if (playing) this.heard.push({ star, level, playing });
      this.next += 1;
    }
    for (const { star, level, playing } of this.heard) {
      playing.shape(level, (readAnchor(star)?.side ?? 0) * PASS_WIDTH);
    }
  }

  hush(): void {
    for (const { playing } of this.heard) playing.stop(PASS_CUT);
    this.heard.length = 0;
  }
}

/**
 * Keeps the music of the ending with its picture. The picture is the clock: it runs
 * the same with sound off, so sound that is turned on half way joins it there.
 */
function followEnding(): () => void {
  const passing = new PassingSound();
  let playing = false;
  let before = 0;

  const stops = [
    subscribeFinale(({ elapsed }) => {
      // It is told once more after it has been left, and must not start all over then.
      if (useFinale.getState().phase === FinalePhase.Idle) return;
      const desk = engine();
      if (!desk || useSound.getState().status !== SoundStatus.On) return;
      if (!playing || Math.abs(elapsed - before) > JUMP) passing.seek(elapsed);
      passing.follow(elapsed, desk.latency);
      before = elapsed;
      if (elapsed >= desk.finaleLength - 0.1) return;
      const drift = elapsed - desk.finaleTime;
      if (!playing || Math.abs(drift) > JUMP) desk.playFinale(elapsed);
      else desk.steerFinale(drift);
      playing = true;
    }),
    useFinale.subscribe(({ phase }) => {
      if (phase !== FinalePhase.Idle || !playing) return;
      playing = false;
      passing.hush();
      engine()?.stopFinale();
    }),
  ];
  return () => stops.forEach((stop) => stop());
}

/** The visitor's own star: a turn of the head rather than a flight, but heard as one. */
function followGuest(): () => void {
  let landed = true;
  const stops = [
    useGuestStar.subscribe(({ star }, previous) => {
      if (star === previous.star) return;
      landed = star === null;
      sfx.play(Cue.Flight, { peakIn: TURN_PEAK, level: 0.75 });
    }),
    subscribeGuestStar(({ arrival }) => {
      if (landed || arrival < LANDS_AT) return;
      landed = true;
      sfx.play(Cue.Arrive);
    }),
  ];
  return () => stops.forEach((stop) => stop());
}

/** The ending is a megabyte, so it is fetched only by someone about to reach it. */
function fetchEndingInTime(): () => void {
  const look = () => {
    const { index } = useJourney.getState();
    if (useSound.getState().status !== SoundStatus.On) return;
    if (index >= JOURNEY.length - 1 - NEAR_THE_END) engine()?.prepareFinale();
  };
  const stops = [useJourney.subscribe(look), useSound.subscribe(look)];
  return () => stops.forEach((stop) => stop());
}

/** The map opens and closes with the same sounds as anything else that fills the screen. */
function followMap(): () => void {
  return useMap.subscribe((state, previous) => {
    if (state.open !== previous.open) sfx.play(state.open ? Cue.Open : Cue.Close);
  });
}

function touchedElement(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const element = target.closest(TOUCHABLE);
  if (!element || element.closest("[data-sound='off']")) return null;
  return element;
}

function hover(element: Element): void {
  const step = element.closest<HTMLElement>("[data-sound-step]")?.dataset.soundStep;
  if (step === undefined) sfx.play(Cue.Hover);
  else sfx.step(Number(step));
}

/** Every link and button answers, without any of them knowing about it. */
function followTouch(): () => void {
  let over: Element | null = null;

  const onOver = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const element = touchedElement(event.target);
    if (element && element !== over) hover(element);
    over = element;
  };
  const onFocus = (event: FocusEvent) => {
    const element = touchedElement(event.target);
    if (element?.matches(":focus-visible")) hover(element);
  };
  // A mouse is heard as it goes down. A finger might be about to scroll, so it waits.
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button === 0 && touchedElement(event.target)) {
      sfx.play(Cue.Press);
    }
  };
  const onClick = (event: MouseEvent) => {
    const mouse = event instanceof PointerEvent && event.pointerType === "mouse";
    if (!mouse && touchedElement(event.target)) sfx.play(Cue.Press);
  };

  document.addEventListener("pointerover", onOver, { passive: true });
  document.addEventListener("focusin", onFocus);
  document.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("pointerover", onOver);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("pointerdown", onDown);
    document.removeEventListener("click", onClick);
  };
}

const GESTURES = ["pointerup", "click", "keydown", "touchend"] as const;

/** Calls back with the first event a browser accepts as a wish to hear something. */
function onGesture(answer: () => void): () => void {
  const listen = (event: Event) => {
    // The sound control answers for itself.
    if (event.target instanceof Element && event.target.closest("[data-sound-control]")) return;
    if (event instanceof KeyboardEvent && (event.key === "Escape" || event.key === "Tab")) return;
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    answer();
  };
  for (const type of GESTURES) window.addEventListener(type, listen, { capture: true });
  return () => {
    for (const type of GESTURES) window.removeEventListener(type, listen, { capture: true });
  };
}

/** Silent while nobody is looking, and back without a jolt when they return. */
function followVisibility(): () => void {
  const look = () => {
    if (useSound.getState().status !== SoundStatus.On) return;
    if (document.hidden) engine()?.close();
    else engine()?.open(true);
  };
  document.addEventListener("visibilitychange", look);
  return () => document.removeEventListener("visibilitychange", look);
}

/**
 * A phone call, an alarm or another app can take the sound away. Browsers differ on
 * whether they give it back by themselves, so it is asked for at once and again at
 * the next touch, which is the one time asking cannot be refused.
 */
function surviveInterruptions(): () => void {
  let stopGesture: (() => void) | null = null;
  let watched: AudioContext | null = null;

  const look = () => {
    const desk = engine();
    if (!desk) return;
    const wanted = useSound.getState().status === SoundStatus.On && !document.hidden;
    const lost = wanted && !desk.resting && desk.context.state !== "running";
    if (!lost) {
      stopGesture?.();
      stopGesture = null;
      return;
    }
    void desk.context.resume().catch(() => undefined);
    stopGesture ??= onGesture(() => desk.recover());
  };
  const watch = () => {
    const context = engine()?.context ?? null;
    if (context === watched) return;
    watched = context;
    context?.addEventListener("statechange", look);
  };
  const unsubscribe = useSound.subscribe(watch);
  watch();
  return () => {
    unsubscribe();
    watched?.removeEventListener("statechange", look);
    stopGesture?.();
  };
}

/** Phones show what is playing on the lock screen. That is a place to name the composer. */
function nameTheMusic(): () => void {
  const session = navigator.mediaSession;
  if (!session || typeof MediaMetadata === "undefined") return () => undefined;
  const [score] = CREDITS;
  const look = () => {
    if (useSound.getState().status !== SoundStatus.On) return;
    session.metadata = new MediaMetadata({ title: score.title, artist: score.author });
    session.setActionHandler("play", turnSoundOn);
    session.setActionHandler("pause", turnSoundOff);
  };
  return useSound.subscribe(look);
}

/** Connects the sound to the site. Returns what undoes it. */
export function directSound(): () => void {
  const handheld = window.matchMedia("(pointer: coarse)").matches;
  useSound.getState().recall();

  const stops = [
    followScene(handheld),
    followEnding(),
    followGuest(),
    fetchEndingInTime(),
    followMap(),
    followTouch(),
    followVisibility(),
    surviveInterruptions(),
    nameTheMusic(),
    // A video may already be talking when the music starts.
    useSound.subscribe((state, previous) => {
      if (state.status === previous.status) return;
      if (state.status === SoundStatus.On) engine()?.setDucked(isDucked());
    }),
    useSound.subscribe((state, previous) => {
      if (state.volume !== previous.volume) engine()?.setVolume(state.volume);
    }),
  ];
  return () => stops.forEach((stop) => stop());
}
