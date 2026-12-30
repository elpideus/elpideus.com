/**
 * The camera of the ending.
 *
 * It falls backwards through the whole journey. Looking the way it came, it
 * passes every star closely enough that each one slides into the frame from
 * behind the lens, fills part of it, and shrinks into the distance to join the
 * ones already there. After the last it rises and looks down, and what was a row
 * of places turns out to be one drawing.
 *
 * The whole move is one curve in space and one in orientation, both sampled by
 * the clock of the ending and smooth in their speed as well as their place, so
 * there is no cut and no stop anywhere in it. Speed follows distance as it does
 * in every other flight: slow beside a star, enormous between two.
 */

import { Quaternion, Vector3 } from "three";

import { StarId } from "@/lib/graph/types";
import { FINALE_AT, FINALE_PASSES } from "@/lib/state/finale";

import { clamp, lerp, smootherstep } from "./math";
import { orientation } from "./orientation";
import { mapViewOf, createMapView, type Fill } from "./stations";
import { placeOf } from "./world";

export interface FinaleSetting {
  /** Seconds into the ending at which the camera was free to follow. */
  readonly from: number;
  /** Where the camera is when it lets go, and how far that is from the star. */
  readonly position: Vector3;
  readonly rotation: Quaternion;
  readonly distance: number;
  readonly aspect: number;
  readonly fov: number;
}

/** How far beside a star the camera passes, in radii. */
const ASIDE = 2.05;
const ASIDE_OF: Partial<Record<StarId, number>> = {
  // Outside its ring of projects, and outside Vega's dust.
  [StarId.Betelgeuse]: 4.4,
  [StarId.Vega]: 3.1,
  [StarId.Proxima]: 2.1,
};
/** How much of that is across the short side of the frame. */
const SLANT = 0.34;

/** The constellation is kept smaller than on the map: the sky is the subject. */
const FILL_LANDSCAPE: Fill = { x: 0.56, y: 0.4 };
const FILL_PORTRAIT: Fill = { x: 0.62, y: 0.5 };

/** The first seconds hardly move: by this time it has gone this far, in log distance. */
const LETTING_GO = { at: 7.5, by: 1.05 } as const;
/** Least time to let go in, for an ending that had to wait for a flight to land. */
const LEAST_RELEASE = 4;
/** Pace beside a star, as a share of the average pace of the legs around it. */
const LINGER = 0.3;
/** Log distance per second still left when the widest frame is reached, and its scale. */
const LAST_PACE = 0.05;
const LAST_SCALE = 0.12;
/** Roll of the widest frame, in radians per second. */
const LAST_ROLL = 0.0042;
/** Log distance per second that counts as full warp. */
const WARP_PACE = 9.3;

const UP = new Vector3(0, 1, 0);
const BACK = new Vector3(0, 0, 1);
const sigmoid = (u: number) => 1 / (1 + Math.exp(-u));

/** A smooth curve through values that only ever rise, with a chosen slope at each. */
interface Pace {
  time: number[];
  value: number[];
  slope: number[];
}

interface Leg {
  readonly from: Vector3;
  readonly to: Vector3;
  readonly leaveAlong: Vector3;
  readonly arriveAlong: Vector3;
  readonly low: number;
  readonly base: number;
  readonly spread: number;
}

interface Turn {
  readonly time: number;
  readonly rotation: Quaternion;
  readonly rate: Quaternion;
}

const roll = new Quaternion();

/** Index of the interval of a rising list that holds `t`. */
function intervalOf(times: readonly number[], t: number): number {
  let i = 0;
  while (i < times.length - 2 && t >= times[i + 1]) i += 1;
  return i;
}

/** The four weights of a cubic through two values with two slopes. */
const weights = { from: 0, leave: 0, to: 0, arrive: 0 };
function hermite(t: number): typeof weights {
  const t2 = t * t;
  const t3 = t2 * t;
  weights.from = 2 * t3 - 3 * t2 + 1;
  weights.leave = t3 - 2 * t2 + t;
  weights.to = -2 * t3 + 3 * t2;
  weights.arrive = t3 - t2;
  return weights;
}

export class FinalePath {
  private legs: Leg[] = [];
  private readonly pace: Pace = { time: [], value: [], slope: [] };
  private turns: Turn[] = [];
  private turnTimes: number[] = [];
  private readonly backwards = new Vector3();
  private readonly map = createMapView();
  private depth = 1;

  /** Distance from the widest frame to what it shows. */
  get width(): number {
    return this.depth;
  }

  /** Orientation the ending comes to rest in. */
  get rest(): Quaternion {
    return this.map.rotation;
  }

  plan(setting: FinaleSetting): void {
    const portrait = setting.aspect < 1;
    mapViewOf(setting.aspect, setting.fov, this.map, portrait ? FILL_PORTRAIT : FILL_LANDSCAPE);
    this.depth = this.map.position.distanceTo(this.map.centre);
    this.backwards.copy(BACK).applyQuaternion(this.map.rotation);

    const stars = FINALE_PASSES.map(({ star }) => placeOf(star));
    const points: Vector3[] = [setting.position.clone()];
    const scales = [setting.distance];
    const along: Vector3[] = [];
    const ways: Vector3[] = [];
    stars.forEach((star, i) => {
      const next = stars[i + 1]?.position ?? this.map.position;
      ways.push(next.clone().sub(star.position).normalize());
      const before = ways[i - 1] ?? ways[i];
      along.push(before.clone().add(ways[i]).normalize());
      if (i === 0) return;
      const across = new Vector3().crossVectors(along[i], UP).normalize();
      const above = new Vector3().crossVectors(across, along[i]);
      const far = star.radius * (ASIDE_OF[star.id] ?? ASIDE);
      // On the side the view is turning away from, so the star crosses the frame
      // instead of sliding along its edge.
      const crossing = (portrait ? above : across).dot(ways[i]);
      const side = Math.abs(crossing) > 0.05 ? Math.sign(crossing) : i % 2 === 0 ? 1 : -1;
      const lift = i % 4 < 2 ? 1 : -1;
      const point = star.position
        .clone()
        .addScaledVector(portrait ? above : across, far * side)
        .addScaledVector(portrait ? across : above, far * SLANT * lift);
      points.push(point);
      scales.push(far);
    });
    along[0] = new Vector3(0, 0, 1).applyQuaternion(setting.rotation);
    points.push(this.map.position.clone());
    scales.push(this.depth * LAST_SCALE);
    along.push(this.backwards.clone());

    const times = [...FINALE_PASSES.map(({ at }) => at), FINALE_AT.opening];
    times[0] = setting.from;
    const letGo = Math.max(LETTING_GO.at, setting.from + LEAST_RELEASE);
    this.planLegs(points, along, scales, times, letGo);
    this.planTurns(setting.rotation, ways, along, times, letGo);
  }

  private planLegs(
    points: Vector3[],
    along: Vector3[],
    scales: number[],
    times: number[],
    letGo: number,
  ): void {
    const { pace } = this;
    this.legs = [];
    pace.time = [times[0]];
    pace.value = [0];
    for (let i = 0; i < points.length - 1; i += 1) {
      const length = Math.max(points[i].distanceTo(points[i + 1]), 1e-3);
      const low = -Math.log(Math.max(length / scales[i], 1.5));
      const high = Math.log(Math.max(length / scales[i + 1], 1.5));
      const base = sigmoid(low);
      this.legs.push({
        from: points[i],
        to: points[i + 1],
        leaveAlong: along[i].clone().multiplyScalar(length),
        arriveAlong: along[i + 1].clone().multiplyScalar(length),
        low,
        base,
        spread: sigmoid(high) - base,
      });
      const before = pace.value[pace.value.length - 1];
      if (i === 0) {
        pace.time.push(letGo);
        pace.value.push(LETTING_GO.by);
      }
      pace.time.push(times[i + 1]);
      pace.value.push(before + high - low);
    }

    const { time, value } = pace;
    const average = (i: number) => (value[i + 1] - value[i]) / (time[i + 1] - time[i]);
    pace.slope = time.map((_, i) => {
      if (i === 0) return 0;
      if (i === time.length - 1) return LAST_PACE;
      const a = average(i - 1);
      const b = average(i);
      // Between letting go and the first star there is nothing to linger over.
      return i === 1 ? (2 * a * b) / (a + b) : LINGER * Math.min(a, b);
    });
  }

  private planTurns(
    first: Quaternion,
    ways: Vector3[],
    along: Vector3[],
    times: number[],
    letGo: number,
  ): void {
    const look = (way: Vector3) => orientation(way.clone().negate(), new Quaternion());
    const keys: { time: number; rotation: Quaternion }[] = [
      { time: times[0], rotation: first.clone() },
      { time: letGo, rotation: first.clone() },
    ];
    for (let i = 1; i < times.length - 1; i += 1) {
      const from = i === 1 ? letGo : times[i - 1];
      keys.push({ time: (from + times[i]) / 2, rotation: look(ways[i - 1]) });
      keys.push({ time: times[i], rotation: look(along[i]) });
    }
    keys.push({ time: FINALE_AT.opening, rotation: this.map.rotation.clone() });

    for (let i = 1; i < keys.length; i += 1) {
      const { rotation: q } = keys[i];
      if (q.dot(keys[i - 1].rotation) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    }
    this.turns = keys.map(({ time, rotation }, i) => {
      const rate = new Quaternion(0, 0, 0, 0);
      const previous = keys[i - 1];
      const next = keys[i + 1];
      // The first turn starts from rest. It can be a wide one, and would
      // otherwise swing the other way first.
      if (i > 1 && previous && next) {
        const before = time - previous.time;
        const after = next.time - time;
        const part = (a: number, b: number, c: number) =>
          (((c - b) / after) * before + ((b - a) / before) * after) / (before + after);
        const [p, q, r] = [previous.rotation, rotation, next.rotation];
        rate.set(part(p.x, q.x, r.x), part(p.y, q.y, r.y), part(p.z, q.z, r.z), part(p.w, q.w, r.w));
      }
      return { time, rotation, rate };
    });
    this.turnTimes = this.turns.map(({ time }) => time);
  }

  /** The camera, `elapsed` seconds into the ending. */
  sample(elapsed: number, position: Vector3, rotation: Quaternion): void {
    const t = clamp(elapsed, this.pace.time[0], FINALE_AT.opening);
    const { time, value } = this.pace;
    const travelled = this.travelled(t);

    // The first leg has two knots of the pace, every other one has one.
    const at = Math.max(intervalOf(time, t) - 1, 0);
    const leg = this.legs[Math.min(at, this.legs.length - 1)];
    const start = at === 0 ? 0 : value[at + 1];
    const s = (sigmoid(leg.low + travelled - start) - leg.base) / leg.spread;
    const w = hermite(clamp(s, 0, 1));
    position
      .copy(leg.from)
      .multiplyScalar(w.from)
      .addScaledVector(leg.leaveAlong, w.leave)
      .addScaledVector(leg.to, w.to)
      .addScaledVector(leg.arriveAlong, w.arrive);

    const i = intervalOf(this.turnTimes, t);
    const a = this.turns[i];
    const b = this.turns[i + 1];
    const h = b.time - a.time;
    const { from, leave, to, arrive } = hermite(clamp((t - a.time) / h, 0, 1));
    const mix = (p: number, m: number, q: number, n: number) =>
      p * from + m * h * leave + q * to + n * h * arrive;
    rotation
      .set(
        mix(a.rotation.x, a.rate.x, b.rotation.x, b.rate.x),
        mix(a.rotation.y, a.rate.y, b.rotation.y, b.rate.y),
        mix(a.rotation.z, a.rate.z, b.rotation.z, b.rate.z),
        mix(a.rotation.w, a.rate.w, b.rotation.w, b.rate.w),
      )
      .normalize();

    // Nearly still, but never frozen: what is left of the fall goes on.
    const after = elapsed - FINALE_AT.opening;
    if (after <= 0) return;
    position.addScaledVector(this.backwards, this.depth * LAST_SCALE * LAST_PACE * after);
    rotation.multiply(roll.setFromAxisAngle(BACK, LAST_ROLL * ((after * after) / (after + 2.5))));
  }

  private travelled(t: number): number {
    const { time, value, slope } = this.pace;
    const i = intervalOf(time, t);
    const h = time[i + 1] - time[i];
    const w = hermite(clamp((t - time[i]) / h, 0, 1));
    return w.from * value[i] + w.leave * h * slope[i] + w.to * value[i + 1] + w.arrive * h * slope[i + 1];
  }

  /** Speed at a moment, 0 to 1, on the scale every other flight uses. */
  speed(elapsed: number): number {
    if (elapsed >= FINALE_AT.opening) return 0;
    const step = 0.05;
    const folds = this.travelled(elapsed + step) - this.travelled(elapsed - step);
    return clamp(folds / (2 * step) / WARP_PACE, 0, 1);
  }

  /** Rough distance to what is in view, which scales the parallax. */
  reach(elapsed: number): number {
    return lerp(6, this.depth, smootherstep(FINALE_AT.lift, FINALE_AT.opening, elapsed));
  }
}
