/** A ring of dust around a star. See `shaders/disc.ts`. */

import { Color, Mesh, Quaternion, Vector3 } from "three";
import type { PerspectiveCamera, PlaneGeometry, ShaderMaterial } from "three";

import { sceneFrame } from "../frame";
import { damp, lerp } from "../math";
import { DISC_FRAGMENT, DISC_VERTEX } from "../shaders/disc";
import { cardGeometry } from "./card";
import { Laying, layerMaterial } from "./materials";
import { DrawOrder } from "./order";
import type { StarBody } from "./StarBody";

export interface DiscSetting {
  readonly cool: string;
  readonly warm: string;
  /** The star it goes around, and passes behind. */
  readonly star: StarBody;
  /** Radii of its two edges in world units. */
  readonly inner: number;
  readonly outer: number;
  readonly direct: boolean;
}

/** Its brightness, and what is left of that with the lens stopped down for words. */
const LEVEL = 0.5;
const LEVEL_STOPPED = 0.34;

const inverse = new Quaternion();

export class DebrisDisc extends Mesh<PlaneGeometry, ShaderMaterial> {
  readonly radius: number;
  hovered = false;
  /** Set from outside: how far the lens is stopped down, 0 to 1. */
  stopped = 0;
  private hover = 0;

  constructor(setting: DiscSetting) {
    // The star's own, by reference: its outline turns with the view.
    const { uAxis, uOblate, uFray, uSpill, uSeed } = setting.star.material.uniforms;
    super(
      cardGeometry(),
      layerMaterial({
        vertexShader: DISC_VERTEX,
        fragmentShader: DISC_FRAGMENT,
        laying: Laying.Light,
        direct: setting.direct,
        uniforms: {
          uEye: { value: new Vector3() },
          uCool: { value: new Color(setting.cool) },
          uWarm: { value: new Color(setting.warm) },
          uInner: { value: setting.inner },
          uOuter: { value: setting.outer },
          uStar: { value: setting.star.radius },
          uAxis,
          uOblate,
          uFray,
          uSpill,
          uSeed,
          uLevel: { value: LEVEL },
          uHover: { value: 0 },
        },
      }),
    );
    // Seen from behind as often as from the front.
    this.material.side = 2;
    this.radius = setting.outer;
    this.frustumCulled = false;
    // After every body: it is light, and it works out for itself what hides it.
    this.renderOrder = DrawOrder.Bodies + 1;
  }

  update(camera: PerspectiveCamera): void {
    const { uniforms } = this.material;
    uniforms.uLevel.value = LEVEL * lerp(1, LEVEL_STOPPED, this.stopped);
    this.hover = damp(this.hover, this.hovered ? 1 : 0, 0.0008, sceneFrame.delta);
    uniforms.uHover.value = this.hover;
    uniforms.uEye.value
      .copy(camera.position)
      .sub(this.position)
      .applyQuaternion(inverse.copy(this.quaternion).invert());
  }

  dispose(): void {
    this.material.dispose();
  }
}
