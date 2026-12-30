/**
 * Builders for the background stars. See `shaders/field.ts` for how they draw.
 *
 * Brightness follows a power law, the way it does in a real sky: for every star
 * bright enough to notice there are hundreds that only add up to a texture.
 * Colours are blackbodies, pulled most of the way to white, because that is how
 * little colour the eye gets from a point of light. All of it is hashed rather
 * than random, so the sky is the same one on every visit.
 */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
  type PerspectiveCamera,
} from "three";

import { sceneUniforms } from "../frame";
import { hashNoise } from "../math";
import { DENSITY_COLUMNS, DENSITY_ROWS, unpackDensity } from "../skyDensity";
import { FAR_FRAGMENT, FAR_VERTEX, FIELD_FRAGMENT, FIELD_VERTEX } from "../shaders/field";
import { DrawOrder } from "./order";

/** Blackbody tints from 3500 K to 20000 K, already mostly desaturated. */
const TINTS = ["#ffd9b8", "#ffe7d2", "#fff3e6", "#ffffff", "#f4f6ff", "#e6edff", "#d6e2ff"].map(
  (hex) => new Color(hex),
);
/** Share of each tint. Cool white dominates, true red and blue are rare. */
const TINT_STEPS = [0.09, 0.22, 0.42, 0.64, 0.8, 0.93, 1];

function writeTint(roll: number, colors: Float32Array, at: number): void {
  const tint = TINTS[TINT_STEPS.findIndex((step) => roll <= step)] ?? TINTS[3];
  colors[at] = tint.r;
  colors[at + 1] = tint.g;
  colors[at + 2] = tint.b;
}

/** Power law brightness from a uniform roll. */
function flux(roll: number, faintest: number, slope: number): number {
  return faintest * Math.pow(1 - roll * 0.9994, -slope);
}

/** Directions on the sky map, thick along the Milky Way. */
function scatter(count: number, seed: number): Float32Array {
  const density = unpackDensity();
  const positions = new Float32Array(count * 3);
  let placed = 0;
  let attempt = seed;

  while (placed < count) {
    attempt += 1;
    const x = hashNoise(attempt * 1.37);
    const y = hashNoise(attempt * 2.11 + 0.5) * 2 - 1;
    const v = Math.acos(y) / Math.PI;
    const cell =
      Math.min(Math.floor(v * DENSITY_ROWS), DENSITY_ROWS - 1) * DENSITY_COLUMNS +
      Math.floor(x * DENSITY_COLUMNS);
    if (hashNoise(attempt * 3.73 + 0.2) > 0.16 + density[cell]) continue;

    const longitude = (x - 0.5) * Math.PI * 2;
    const across = Math.sqrt(1 - y * y);
    positions[placed * 3] = Math.sin(longitude) * across;
    positions[placed * 3 + 1] = y;
    positions[placed * 3 + 2] = -Math.cos(longitude) * across;
    placed += 1;
  }
  return positions;
}

export class FarStars extends Points<BufferGeometry, ShaderMaterial> {
  /** Unit directions in sky map space, for the pointer to search. */
  readonly directions: Float32Array;

  constructor(count: number, direct: boolean) {
    const directions = scatter(count, 11);
    const fluxes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      fluxes[i] = flux(hashNoise(i * 1.93 + 0.4), 0.13, 0.54);
      writeTint(hashNoise(i * 2.71 + 0.9), colors, i * 3);
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(directions, 3));
    geometry.setAttribute("aFlux", new BufferAttribute(fluxes, 1));
    geometry.setAttribute("aColor", new BufferAttribute(colors, 3));

    super(
      geometry,
      new ShaderMaterial({
        vertexShader: FAR_VERTEX,
        fragmentShader: FAR_FRAGMENT,
        defines: direct ? { DIRECT: "" } : {},
        uniforms: { ...sceneUniforms },
        blending: AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    this.directions = directions;
    this.frustumCulled = false;
    this.renderOrder = DrawOrder.FarStars;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

export interface FieldSetting {
  readonly count: number;
  /** Edge of the wrapping box, in world units. */
  readonly span: number;
  /** Radius of one point in world units, before the pixel floor. */
  readonly grain: number;
  readonly faintest: number;
  readonly slope: number;
  readonly order: DrawOrder;
  readonly seed: number;
}

/** Stars far enough apart to stream past during a flight. */
export const FIELD_STARS: FieldSetting = {
  count: 3200,
  span: 980,
  grain: 0.42,
  faintest: 0.16,
  slope: 0.45,
  order: DrawOrder.Field,
  seed: 2207,
};

/** Motes around the camera: what makes a slow move near a star feel close. */
export const FIELD_DUST: FieldSetting = {
  count: 420,
  span: 34,
  grain: 0.011,
  faintest: 0.05,
  slope: 0.4,
  order: DrawOrder.Dust,
  seed: 9931,
};

export class FieldStars extends Mesh<InstancedBufferGeometry, ShaderMaterial> {
  private readonly span: number;

  constructor(setting: FieldSetting, direct: boolean, share = 1) {
    const count = Math.round(setting.count * share);
    const seeds = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const base = setting.seed + i * 5;
      seeds[i * 4] = hashNoise(base);
      seeds[i * 4 + 1] = hashNoise(base + 1);
      seeds[i * 4 + 2] = hashNoise(base + 2);
      seeds[i * 4 + 3] = flux(hashNoise(base + 3), setting.faintest, setting.slope);
      writeTint(hashNoise(base + 4), colors, i * 3);
    }

    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
    geometry.setAttribute("aColor", new InstancedBufferAttribute(colors, 3));
    geometry.instanceCount = count;

    super(
      geometry,
      new ShaderMaterial({
        vertexShader: FIELD_VERTEX,
        fragmentShader: FIELD_FRAGMENT,
        defines: direct ? { DIRECT: "" } : {},
        uniforms: {
          ...sceneUniforms,
          uOffset: { value: new Vector3() },
          uSpan: { value: setting.span },
          uGrain: { value: setting.grain },
          uLevel: { value: 1 },
        },
        blending: AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    this.span = setting.span;
    this.frustumCulled = false;
    this.renderOrder = setting.order;
  }

  /**
   * The camera's place inside the wrapping box is taken here, in double
   * precision: a float in the shader has lost its decimals a few thousand
   * units from the origin and the near dust would jitter.
   */
  update(camera: PerspectiveCamera, level: number): void {
    const { span } = this;
    const { uOffset, uLevel } = this.material.uniforms;
    uOffset.value.set(
      camera.position.x % span,
      camera.position.y % span,
      camera.position.z % span,
    );
    uLevel.value = level;
    this.visible = level > 0.002;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
