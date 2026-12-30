/**
 * Short sounds, decoded once and played from memory.
 *
 * A cue with several takes never plays the same one twice running: the ear picks
 * up a repeated sample at once, and that is the moment a place turns back into a
 * web page.
 */

import { SAMPLES, type SampleCue } from "./cues";
import { decibelsToGain, glide } from "./loudness";

export interface SampleOptions {
  /** A certain take, for cues whose takes are not interchangeable. */
  readonly take?: number;
  /** 1 for the pitch and speed it was recorded at. */
  readonly rate?: number;
  /** -1 left to 1 right. */
  readonly pan?: number;
  /** Extra level on top of the cue's own, 1 for none. */
  readonly level?: number;
  /**
   * Seconds from now at which the loudest moment should fall. The sound starts
   * later, or further in, to make that so.
   */
  readonly peakIn?: number;
}

/** A sound that is playing and can still be shaped. */
export interface Playing {
  /** Which take was picked, for cues that have several. */
  readonly take: number;
  readonly shape: (level: number, pan: number) => void;
  readonly stop: (seconds: number) => void;
}

/** Long enough that a sound started half way in does not click. */
const EDGE = 0.012;

const ahead = new Map<string, Promise<ArrayBuffer>>();

async function download(src: string): Promise<ArrayBuffer> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`answered ${response.status}`);
  return response.arrayBuffer();
}

/**
 * Fetches a cue before there is anything to play it with. The click that starts the
 * engine is also the moment the first sound is due, which leaves no time to ask for it.
 */
export function fetchAhead(cue: SampleCue): void {
  for (const src of SAMPLES[cue].src) {
    if (ahead.has(src)) continue;
    const data = download(src);
    // Whoever needs it will hear about the failure and try again.
    data.catch(() => ahead.delete(src));
    ahead.set(src, data);
  }
}

export class Sampler {
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private readonly ready = new Map<string, AudioBuffer>();
  private readonly lastTake = new Map<SampleCue, number>();

  constructor(
    private readonly context: AudioContext,
    private readonly output: AudioNode,
  ) {}

  load(cue: SampleCue): Promise<unknown> {
    return Promise.all(SAMPLES[cue].src.map((src) => this.fetch(src)));
  }

  /** Plays a cue, or does nothing if it has not arrived yet: late is worse than never. */
  play(cue: SampleCue, options: SampleOptions = {}): Playing | null {
    const take = options.take ?? this.pick(cue);
    const buffer = this.ready.get(SAMPLES[cue].src[take]);
    if (!buffer) return null;

    const { context } = this;
    const { rate = 1, pan = 0, level = 1, peakIn } = options;
    const { decibels, peaks } = SAMPLES[cue];
    const base = decibelsToGain(decibels);
    const lead = peakIn === undefined ? 0 : peakIn - (peaks?.[take] ?? 0) / rate;
    const offset = Math.max(-lead, 0) * rate;
    const start = context.currentTime + Math.max(lead, 0);

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    if (offset > 0) {
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(base * level, start + EDGE);
    } else gain.gain.value = base * level;
    const panner = context.createStereoPanner();
    panner.pan.value = pan;

    source.connect(gain).connect(panner).connect(this.output);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      panner.disconnect();
    };
    source.start(start, offset);

    return {
      take,
      shape: (nextLevel, nextPan) => {
        glide(gain.gain, base * nextLevel, 0.12, context);
        glide(panner.pan, Math.min(Math.max(nextPan, -1), 1), 0.2, context);
      },
      stop: (seconds) => {
        glide(gain.gain, 0, seconds, context);
        source.stop(context.currentTime + seconds * 1.4);
      },
    };
  }

  private pick(cue: SampleCue): number {
    const takes = SAMPLES[cue].src.length;
    if (takes === 1) return 0;
    const last = this.lastTake.get(cue);
    const step = last === undefined ? 0 : last + 1;
    const spread = last === undefined ? takes : takes - 1;
    const take = (step + Math.floor(Math.random() * spread)) % takes;
    this.lastTake.set(cue, take);
    return take;
  }

  private fetch(src: string): Promise<AudioBuffer | null> {
    const known = this.buffers.get(src);
    if (known) return known;
    const data = ahead.get(src) ?? download(src);
    // Decoding empties it, so it can only be used once.
    ahead.delete(src);
    const loading = data
      .then((bytes) => this.context.decodeAudioData(bytes))
      .then((buffer) => {
        this.ready.set(src, buffer);
        return buffer;
      })
      .catch((error: unknown) => {
        console.error(`${src} could not be loaded.`, error);
        this.buffers.delete(src);
        return null;
      });
    this.buffers.set(src, loading);
    return loading;
  }
}
