/**
 * Directs the ending: what the camera, the sky and the light do at each moment.
 *
 * `finalePath.ts` is where the camera goes; this is everything else about the
 * shot. The sky is fixed to the world for once, so that falling and turning feel
 * like one thing, and it is eased towards its last framing underneath the fast
 * part. Both rigs ask this for the same shot and only hold the camera
 * differently.
 */

import { Quaternion, Vector3 } from "three";

import type { StarId } from "@/lib/graph/types";
import { finale, FINALE_AT, FINALE_PASSES } from "@/lib/state/finale";

import { FinalePath, type FinaleSetting } from "./finalePath";
import { clamp, lerp, smootherstep } from "./math";
import { finaleSkyPose } from "./skyPoses";

/** The picture brightens with the chord by this share, and settles again. */
const SWELL = 0.3;
const SWELL_SECONDS = 2.6;
/** Extra light in the sky, on top of what the map view gives it. */
const SKY_LIFT = 0.4;
/** The constellation's lines against how the map draws them. */
const LINES = 1.5;
/** And its stars against how large the map marks them. */
const BOLD = 1.9;

export interface EndingLens {
  /** Where a star at rest stands in the frame, and where the constellation does. */
  readonly restX: number;
  readonly restY: number;
  readonly wideX: number;
  readonly wideY: number;
  /** How much wider the sky gets. */
  readonly skyZoom: number;
  readonly portrait: boolean;
}

export class Ending {
  readonly sky = new Quaternion();
  axisX = 0.5;
  axisY = 0.5;
  skyZoom = 1;
  /** The star just passed, and the one behind the camera that comes next. */
  get passed(): StarId {
    return finale.passed;
  }

  get next(): StarId {
    const at = FINALE_PASSES.findIndex(({ star }) => star === finale.passed);
    return FINALE_PASSES[Math.min(at + 1, FINALE_PASSES.length - 1)].star;
  }

  /** 0 among the stars, 1 on the widest frame. */
  wide = 0;
  /** Exposure, above 1 for a moment at the chord. */
  light = 1;
  lines = 1;
  bold = 1;
  skyLift = 0;
  speed = 0;
  reach = 1;

  private readonly path = new FinalePath();
  private readonly world = new Quaternion();
  private readonly correction = new Quaternion();
  private readonly turned = new Quaternion();
  private readonly level = new Quaternion();
  private lens: EndingLens | null = null;

  /** `sky` is how the sky is turned at the moment the camera lets go. */
  begin(setting: FinaleSetting, sky: Quaternion, lens: EndingLens): void {
    this.lens = lens;
    this.path.plan(setting);
    this.world.copy(setting.rotation).invert().premultiply(sky);
    this.correction
      .copy(this.world)
      .multiply(this.path.rest)
      .invert()
      .multiply(finaleSkyPose(lens.portrait));
  }

  frame(elapsed: number, position: Vector3, rotation: Quaternion): void {
    const { lens } = this;
    if (!lens) return;
    this.path.sample(elapsed, position, rotation);

    this.turned
      .copy(this.level)
      .slerp(this.correction, smootherstep(FINALE_AT.drift, FINALE_AT.opening, elapsed));
    this.sky.copy(this.world).multiply(rotation).multiply(this.turned);

    const centred = smootherstep(1.5, 13, elapsed);
    this.wide = smootherstep(FINALE_AT.lift - 0.4, FINALE_AT.opening + 0.5, elapsed);
    this.axisX = lerp(lerp(lens.restX, 0.5, centred), lens.wideX, this.wide);
    this.axisY = lerp(lerp(lens.restY, 0.5, centred), lens.wideY, this.wide);
    this.skyZoom = lerp(1, lens.skyZoom, this.wide);
    this.skyLift = SKY_LIFT * this.wide;
    this.lines = lerp(1, LINES, this.wide);
    this.bold = lerp(1, BOLD, this.wide);
    this.speed = this.path.speed(elapsed);
    this.reach = this.path.reach(elapsed);
    this.light = this.exposure(elapsed);
  }

  /** The chord, and then the slow way down to black. */
  private exposure(elapsed: number): number {
    const since = elapsed - FINALE_AT.opening;
    const swell =
      smootherstep(FINALE_AT.lift, FINALE_AT.opening, elapsed) *
      (since > 0 ? Math.exp(-since / SWELL_SECONDS) : 1);
    // Even steps to the eye, which is what makes a fade feel slow.
    const left = clamp((FINALE_AT.black - elapsed) / (FINALE_AT.black - FINALE_AT.resolve), 0, 1);
    return (1 + SWELL * swell) * Math.pow(left * left * (3 - 2 * left), 1.6);
  }
}
