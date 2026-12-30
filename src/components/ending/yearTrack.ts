/**
 * The year in the corner of the ending, as a movement with mass.
 *
 * It starts where the light of Canopus did, comes forward as the camera falls back
 * and is at the year of Proxima when the camera is at Proxima, so that the last few
 * years before today go by one at a time and today is reached the way a heavy wheel
 * stops. Then it waits. When the basses come back it leaves again, forwards, and it
 * is still running when it goes dark: the last year it reaches is the one in which
 * the last of tonight's light gets here.
 */

import { decimalYear, lightArrivesYear, lightLeftYear } from "@/lib/content/starlight";
import { PASSING } from "@/lib/content/ending";
import { StarId } from "@/lib/graph/types";
import { FINALE_AT, FINALE_PASSES } from "@/lib/state/finale";

import { exposureAt } from "./exposure";

interface Key {
  readonly at: number;
  readonly year: number;
}

/** Seconds during which there is a year in the corner at all. */
const SEEN = { from: 1, to: 35.3 } as const;

/** The camera hardly moves before this, and then lets go. As in `finalePath.ts`. */
const LETTING_GO = { at: 7.5, share: 0.16 } as const;
/**
 * When it stands still. The wheel turns for a while without reaching another year:
 * the last one comes up at 15.9, with the line "And right now, new light is leaving."
 */
const TODAY_AT = 17.4;
/** How much of the way into the future is behind it when the camera starts to rise. */
const LIFT_SHARE = 0.42;

/** A curve through values that only rise, starting and ending at rest. */
class Track {
  private readonly slopes: readonly number[];

  constructor(private readonly keys: readonly Key[]) {
    const pace = keys.slice(1).map((key, i) => (key.year - keys[i].year) / (key.at - keys[i].at));
    this.slopes = keys.map((_, i) => {
      const before = pace[i - 1];
      const after = pace[i];
      // The harmonic mean keeps to the slower side, so the curve never overshoots.
      return before > 0 && after > 0 ? (2 * before * after) / (before + after) : 0;
    });
  }

  at(time: number): number {
    const { keys, slopes } = this;
    if (time <= keys[0].at) return keys[0].year;
    const next = keys.findIndex((key) => key.at > time);
    if (next < 0) return keys[keys.length - 1].year;
    const from = keys[next - 1];
    const to = keys[next];
    const span = to.at - from.at;
    const t = (time - from.at) / span;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * from.year +
      (t3 - 2 * t2 + t) * span * slopes[next - 1] +
      (3 * t2 - 2 * t3) * to.year +
      (t3 - t2) * span * slopes[next]
    );
  }
}

/** What the corner shows at a moment: a year, and how bright it is. */
export interface CornerYear {
  readonly year: number;
  readonly light: number;
}

function passOf(star: StarId): number {
  return FINALE_PASSES.find((pass) => pass.star === star)?.at ?? FINALE_AT.drift;
}

/** The corner of the ending on the night of `now`. */
export class CornerYears {
  private readonly past: Track;
  private readonly future: Track;

  constructor(now: Date) {
    const first = lightLeftYear(StarId.Canopus, now);
    const today = Math.floor(decimalYear(now));
    const last = Math.max(...FINALE_PASSES.map(({ star }) => lightArrivesYear(star, now)));
    const nearest = lightLeftYear(StarId.Proxima, now);

    this.past = new Track([
      { at: SEEN.from + 0.2, year: first },
      { at: LETTING_GO.at, year: first + (nearest - first) * LETTING_GO.share },
      { at: passOf(StarId.Proxima), year: nearest },
      { at: TODAY_AT, year: today },
    ]);
    this.future = new Track([
      { at: PASSING.from, year: today },
      { at: FINALE_AT.lift, year: today + (last - today) * LIFT_SHARE },
      { at: FINALE_AT.opening - 0.2, year: last },
    ]);
  }

  at(elapsed: number): CornerYear {
    const track = elapsed < PASSING.from ? this.past : this.future;
    return { year: Math.round(track.at(elapsed)), light: exposureAt(elapsed, SEEN.from, SEEN.to) };
  }
}
