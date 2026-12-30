"use client";

/**
 * The mixing desk.
 *
 *   score, bed -> tone -> duck -> music -+
 *   finale ------------> duck ----^      +-> limiter -> tap -> volume -> gate -> out
 *   samples ------------> effects -------+
 *
 * The limiter sits before the volume so that turning the site down never changes
 * how it is mixed, and the meter reads from the same place for the same reason.
 * The gate is separate from the volume: it closes for a muted or hidden page and
 * opens again on whatever level the visitor had chosen.
 *
 * Nothing here is created, and nothing is fetched, until `start` is called from
 * inside a click. It knows nothing about stars or scenes: `director.ts` does.
 */

import { Cue, LOOP_OVERLAP, MUSIC, type SampleCue } from "./cues";
import { decibelsToGain, expose, glide, volumeToGain } from "./loudness";
import { Sampler, type Playing, type SampleOptions } from "./sampler";
import { StreamLoop, Voice } from "./stream";

/** Seconds for each part to come up out of silence after the click. */
const BED_RISE = 2;
const SCORE_RISE = 5;
/** Volume follows the hand this closely, in seconds. */
const VOLUME_GLIDE = 0.02;
/** The gate: quick to close, gentle to open. */
const GATE_CLOSE = 0.22;
const GATE_OPEN = 0.5;
const RETURN = 1.2;

const DUCK_DECIBELS = -12;
const DUCK_DOWN = 0.35;
const DUCK_UP = 1.4;

/** Seconds over which the score leaves as the ending begins, and returns after it. */
const SCORE_LEAVES = 7;
const FINALE_CUT = 1.4;

/** Peaks above this are held, in decibels. */
const CEILING = -4;
/** What the compressor adds of its own accord for the settings above, taken back off. */
const MAKEUP = -(CEILING * (1 - 1 / 20) * 0.6);

const METER_SIZE = 1024;

export interface Tone {
  /** Low-pass corner in hertz. */
  readonly cutoff: number;
  /** Level of the score, 1 for as recorded. */
  readonly level: number;
}

interface Safari extends Navigator {
  audioSession?: { type: string };
}

/** The desk once it exists, which is only after the click. */
class Desk {
  readonly context: AudioContext;
  readonly sampler: Sampler;
  readonly meter: AnalyserNode;
  private readonly tone: BiquadFilterNode;
  private readonly duck: GainNode;
  private readonly volume: GainNode;
  private readonly gate: GainNode;
  private readonly score: StreamLoop;
  private readonly bed: StreamLoop;
  private readonly finale: Voice;
  private readonly scoreRise: GainNode;
  private readonly bedRise: GainNode;
  private readonly scoreLevel: GainNode;
  private readonly scorePresence: GainNode;
  private readonly bedPresence: GainNode;
  private readonly finaleLevel: GainNode;
  private sleep = 0;
  private asleep = false;
  /** Timers that stop what can no longer be heard. */
  private scoreRest = 0;
  private finaleRest = 0;
  private scoreAway = false;
  private finaleHeld = false;

  constructor(volume: number) {
    // Asked for sound, a phone should play it even with the ringer off.
    const session = (navigator as Safari).audioSession;
    if (session) session.type = "playback";

    const context = new AudioContext({ latencyHint: "interactive" });
    this.context = context;
    const gain = (value: number) => {
      const node = context.createGain();
      node.gain.value = value;
      return node;
    };

    this.gate = gain(0);
    this.volume = gain(volumeToGain(volume));
    this.volume.connect(this.gate).connect(context.destination);

    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = CEILING;
    limiter.ratio.value = 20;
    limiter.knee.value = 0;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    const trim = gain(decibelsToGain(-MAKEUP));
    limiter.connect(trim).connect(this.volume);

    this.meter = context.createAnalyser();
    this.meter.fftSize = METER_SIZE;
    this.meter.smoothingTimeConstant = 0.6;
    // The range the score actually moves in, so that its quiet and its loud look different.
    this.meter.minDecibels = -62;
    this.meter.maxDecibels = -28;
    trim.connect(this.meter);

    const effects = gain(1);
    effects.connect(limiter);
    const music = gain(1);
    music.connect(limiter);

    this.duck = gain(1);
    this.duck.connect(music);
    this.tone = context.createBiquadFilter();
    this.tone.type = "lowpass";
    this.tone.frequency.value = 600;
    this.tone.Q.value = 0.5;
    this.tone.connect(this.duck);

    const chain = (decibels: number) => {
      const rise = gain(0);
      const presence = gain(1);
      const level = gain(decibelsToGain(decibels));
      rise.connect(presence).connect(level).connect(this.tone);
      return { rise, presence, level };
    };
    const score = chain(MUSIC[Cue.Score].decibels);
    const bed = chain(MUSIC[Cue.Bed].decibels);
    this.scoreRise = score.rise;
    this.scorePresence = score.presence;
    this.scoreLevel = score.level;
    this.bedRise = bed.rise;
    this.bedPresence = bed.presence;
    this.score = new StreamLoop(context, score.rise, MUSIC[Cue.Score].src, LOOP_OVERLAP);
    this.bed = new StreamLoop(context, bed.rise, MUSIC[Cue.Bed].src, LOOP_OVERLAP);

    this.finaleLevel = gain(decibelsToGain(MUSIC[Cue.Finale].decibels));
    this.finaleLevel.connect(this.duck);
    this.finale = new Voice(context, this.finaleLevel);

    this.sampler = new Sampler(context, effects);
  }

  /** The first sound. Everything that needs the click to still be happening is in here. */
  begin(): void {
    void this.context.resume();
    this.bed.start();
    this.score.start();
    this.finale.unlock();
    expose(this.bedRise.gain, BED_RISE, this.context);
    expose(this.scoreRise.gain, SCORE_RISE, this.context);
    this.gate.gain.value = 1;
  }

  setVolume(volume: number): void {
    glide(this.volume.gain, volumeToGain(volume), VOLUME_GLIDE, this.context);
  }

  setTone({ cutoff, level }: Tone): void {
    glide(this.tone.frequency, cutoff, 0.35, this.context);
    glide(this.scoreLevel.gain, decibelsToGain(MUSIC[Cue.Score].decibels) * level, 0.8, this.context);
  }

  setDucked(ducked: boolean): void {
    glide(
      this.duck.gain,
      ducked ? decibelsToGain(DUCK_DECIBELS) : 1,
      ducked ? DUCK_DOWN : DUCK_UP,
      this.context,
    );
  }

  /** Fades to nothing, then stops the clocks so an idle page costs no battery. */
  close(): void {
    glide(this.gate.gain, 0, GATE_CLOSE, this.context);
    window.clearTimeout(this.sleep);
    this.sleep = window.setTimeout(() => {
      this.asleep = true;
      this.score.pause();
      this.bed.pause();
      this.finaleHeld = this.finale.playing;
      if (this.finaleHeld) this.finale.element.pause();
      void this.context.suspend();
    }, GATE_CLOSE * 1300);
  }

  /** `gently` for coming back to the page, quicker when the visitor pressed for it. */
  open(gently: boolean): void {
    window.clearTimeout(this.sleep);
    void this.context.resume();
    if (this.asleep) {
      this.asleep = false;
      if (!this.scoreAway) this.score.resume();
      this.bed.resume();
      if (this.finaleHeld) this.finale.play();
      this.finaleHeld = false;
    }
    glide(this.gate.gain, 1, gently ? RETURN : GATE_OPEN, this.context);
  }

  /** True while the desk has put itself to sleep, as opposed to having been silenced. */
  get resting(): boolean {
    return this.asleep;
  }

  /** Starts again whatever another app stopped. Call inside a gesture. */
  recover(): void {
    void this.context.resume();
    if (!this.scoreAway) this.score.resume();
    this.bed.resume();
  }

  prepareFinale(): void {
    this.finale.prepare(MUSIC[Cue.Finale].src);
    void this.sampler.load(Cue.Pass);
  }

  /** Starts or moves the ending. The score leaves while it comes in underneath. */
  playFinale(from: number): void {
    this.prepareFinale();
    window.clearTimeout(this.finaleRest);
    this.scoreAway = true;
    glide(this.finaleLevel.gain, decibelsToGain(MUSIC[Cue.Finale].decibels), 0.05, this.context);
    this.finale.play(from);
    // Joining it late means the score should already be gone.
    const leaving = Math.max(SCORE_LEAVES - from, 0.5);
    glide(this.scorePresence.gain, 0, leaving, this.context);
    glide(this.bedPresence.gain, 0, leaving, this.context);
    window.clearTimeout(this.scoreRest);
    // Once it cannot be heard it need not be played either.
    this.scoreRest = window.setTimeout(() => this.score.pause(), SCORE_LEAVES * 1600);
  }

  /** Seconds until something played now is heard. Wireless headphones make it a long time. */
  get latency(): number {
    return this.context.outputLatency || 0;
  }

  /** Seconds into the ending as it is heard. */
  get finaleTime(): number {
    return this.finale.element.currentTime - this.latency;
  }

  get finaleLength(): number {
    const { duration } = this.finale.element;
    return Number.isFinite(duration) ? duration : Infinity;
  }

  /** Nudges the ending back into step with the picture, too little to be heard as pitch. */
  steerFinale(drift: number): void {
    const { element } = this.finale;
    element.preservesPitch = false;
    element.playbackRate = Math.abs(drift) < 0.03 ? 1 : 1 + Math.sign(drift) * 0.006;
  }

  /** Leaves the ending, however far it got, and lets the score back in from the top. */
  stopFinale(): void {
    glide(this.finaleLevel.gain, 0, FINALE_CUT, this.context);
    this.finaleHeld = false;
    this.finaleRest = window.setTimeout(() => this.finale.element.pause(), FINALE_CUT * 1300);
    window.clearTimeout(this.scoreRest);
    this.scoreAway = false;
    this.score.pause();
    this.score.rewind();
    this.scorePresence.gain.cancelScheduledValues(0);
    this.scorePresence.gain.setValueAtTime(1, this.context.currentTime);
    expose(this.scoreRise.gain, SCORE_RISE, this.context);
    if (!this.asleep) this.score.resume();
    glide(this.bedPresence.gain, 1, SCORE_RISE, this.context);
  }
}

let desk: Desk | null = null;
let refused = false;

/** Builds the desk and starts the music. Must be called from inside a click or a key press. */
export function startEngine(volume: number): boolean {
  if (desk) return true;
  if (refused) return false;
  try {
    desk = new Desk(volume);
    desk.begin();
    return true;
  } catch (error) {
    console.error("Sound is not available.", error);
    refused = true;
    return false;
  }
}

/** The desk, or null while the site has never been asked for sound. */
export function engine(): Desk | null {
  return desk;
}

export type { Playing, SampleOptions, SampleCue, Desk };
