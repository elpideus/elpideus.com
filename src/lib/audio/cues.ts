/**
 * Every sound on the site, as data: which files it has and how loud it sits.
 *
 * Levels are decibels relative to the file, chosen from the measured loudness of
 * each one (see `public/audio/CREDITS.md`). The rule behind them is that nothing
 * before the ending may be as loud as the ending: the score plays at its own
 * -20 LUFS, the finale at -16 through the very same gain, and everything the
 * visitor touches stays well under both.
 */

export enum Cue {
  Score = "score",
  Bed = "bed",
  Finale = "finale",
  Ignite = "ignite",
  Flight = "flight",
  Arrive = "arrive",
  Hover = "hover",
  Press = "press",
  Pass = "pass",
  Open = "open",
  Close = "close",
}

/** Long pieces, streamed. Decoding them would hold minutes of raw audio in memory. */
export type MusicCue = Cue.Score | Cue.Bed | Cue.Finale;
/** Short ones, decoded once and then played from memory without delay. */
export type SampleCue = Exclude<Cue, MusicCue>;

const at = (name: string) => `/audio/${name}.m4a`;

export const MUSIC: Record<MusicCue, { readonly src: string; readonly decibels: number }> = {
  [Cue.Score]: { src: at("score"), decibels: 0 },
  // On its own it is as loud as the score, and it is only the air in the room.
  [Cue.Bed]: { src: at("bed"), decibels: -14 },
  [Cue.Finale]: { src: at("finale"), decibels: 0 },
};

export interface SampleSheet {
  readonly src: readonly string[];
  readonly decibels: number;
  /** Seconds into each take at which it is loudest, for sounds that have to land on something. */
  readonly peaks?: readonly number[];
}

export const SAMPLES: Record<SampleCue, SampleSheet> = {
  // Blooms where the diamond ring breaks.
  [Cue.Ignite]: { src: [at("ignite")], decibels: -1, peaks: [1.7] },
  // Loudest as the camera passes, half way.
  [Cue.Flight]: {
    src: [at("flight-1"), at("flight-2"), at("flight-3")],
    decibels: 2,
    peaks: [0.75, 1.25, 1.35],
  },
  [Cue.Arrive]: { src: [at("arrive-1"), at("arrive-2"), at("arrive-3")], decibels: 1 },
  // One for each star the ending falls past, in that order. See `passes.ts`.
  [Cue.Pass]: {
    src: [1, 2, 3, 4, 5, 6, 7, 8].map((star) => at(`pass-${star}`)),
    decibels: 0,
    peaks: [1.61, 1.45, 2.06, 0.91, 0.74, 0.59, 0.38, 0.64],
  },
  [Cue.Hover]: { src: [at("hover")], decibels: -1 },
  [Cue.Press]: { src: [at("press")], decibels: -4 },
  [Cue.Open]: { src: [at("open")], decibels: 1 },
  [Cue.Close]: { src: [at("close")], decibels: 1 },
};

/** Both loops were cut with fades of this length at each end, made to overlap. */
export const LOOP_OVERLAP = 4;

/**
 * E flat minor pentatonic, in semitones from the pitch of the `hover` file, which
 * is an E flat. Nine steps for the nine scenes, from an octave below it to a
 * fifth above, so the top never gets shrill.
 */
const PENTATONIC: readonly number[] = [-12, -9, -7, -5, -2, 0, 3, 5, 7];

/** Playback rate that puts `hover` on the given step of the scale. */
export function scaleRate(step: number): number {
  const index = Math.min(Math.max(Math.round(step), 0), PENTATONIC.length - 1);
  return 2 ** (PENTATONIC[index] / 12);
}
