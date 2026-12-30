/** A planet: the same kind of card as a star, lit by one instead. */

import { Color, Matrix3, Matrix4, Mesh, Quaternion, Vector3 } from "three";
import type { PerspectiveCamera, PlaneGeometry, ShaderMaterial } from "three";

import { sceneFrame } from "../frame";
import { damp } from "../math";
import { PLANET_FRAGMENT, PLANET_VERTEX } from "../shaders/planet";
import { cardGeometry } from "./card";
import { Laying, layerMaterial } from "./materials";
import { DrawOrder } from "./order";

export interface PlanetSetting {
  readonly base: string;
  readonly accent: string;
  /** Colour and strength of the light that falls on it. */
  readonly sun: Color;
  readonly radius: number;
  readonly seed: number;
  /** 1 for cloud bands, 0 for ground. */
  readonly bands: number;
  readonly rough: number;
  readonly air: number;
  readonly direct: boolean;
}

/** Axial tilt and day length, shared: nobody can measure either of them. */
const TILT = new Quaternion().setFromAxisAngle(new Vector3(0.3, 0, 1).normalize(), 0.42);
const SPIN = 0.03;

const UP = new Vector3(0, 1, 0);
const toView = new Quaternion();
const turn = new Quaternion();
const matrix = new Matrix4();

export class PlanetBody extends Mesh<PlaneGeometry, ShaderMaterial> {
  readonly frame = new Quaternion();
  readonly radius: number;
  hovered = false;
  private readonly seed: number;
  private hover = 0;

  constructor(setting: PlanetSetting) {
    super(
      cardGeometry(),
      layerMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: PLANET_FRAGMENT,
        laying: Laying.Cover,
        direct: setting.direct,
        uniforms: {
          uRadius: { value: setting.radius },
          uBase: { value: new Color(setting.base) },
          uAccent: { value: new Color(setting.accent) },
          uSun: { value: setting.sun },
          uToSun: { value: new Vector3(0, 0, 1) },
          uBody: { value: new Matrix3() },
          uBands: { value: setting.bands },
          uRough: { value: setting.rough },
          uAir: { value: setting.air },
          uSeed: { value: setting.seed },
          uHover: { value: 0 },
        },
      }),
    );
    this.radius = setting.radius;
    this.seed = setting.seed;
    this.frustumCulled = false;
    this.renderOrder = DrawOrder.Bodies;
  }

  /** `sun` is where the light comes from, in world space. */
  update(camera: PerspectiveCamera, sun: Vector3): void {
    const { uniforms } = this.material;
    this.hover = damp(this.hover, this.hovered ? 1 : 0, 0.0008, sceneFrame.delta);
    uniforms.uHover.value = this.hover;

    toView.copy(camera.quaternion).invert();
    uniforms.uToSun.value.copy(sun).sub(this.position).normalize().applyQuaternion(toView);

    toView.copy(this.frame).multiply(TILT);
    toView.multiply(turn.setFromAxisAngle(UP, this.seed + sceneFrame.time * SPIN));
    toView.invert().multiply(camera.quaternion);
    uniforms.uBody.value.setFromMatrix4(matrix.makeRotationFromQuaternion(toView));
  }

  dispose(): void {
    this.material.dispose();
  }
}
