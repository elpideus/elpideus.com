/** The Milky Way, drawn first and over the whole frame. */

import { Mesh, ShaderMaterial } from "three";

import { sceneUniforms } from "../frame";
import { damp } from "../math";
import type { SkyMap } from "../skyMap";
import { SKY_FRAGMENT, SKY_VERTEX } from "../shaders/sky";
import { DrawOrder } from "./order";
import { screenTriangle } from "./screenTriangle";

/** Brightness of the sky behind a star, and with the whole map in view. */
const GAIN_REST = 0.62;
const GAIN_MAP = 0.85;

export class Backdrop extends Mesh<ReturnType<typeof screenTriangle>, ShaderMaterial> {
  constructor(map: SkyMap, direct: boolean) {
    super(
      screenTriangle(),
      new ShaderMaterial({
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        defines: direct ? { DIRECT: "" } : {},
        uniforms: {
          ...sceneUniforms,
          uSky: { value: map.texture },
          uSkySize: { value: map.size },
          uGain: { value: GAIN_REST },
          uReady: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = DrawOrder.Sky;
  }

  /** Fades the map in once it is on the GPU. Behind the loader nobody sees it. */
  reveal(loaded: boolean, smoothing: number, delta: number): void {
    const { uReady } = this.material.uniforms;
    uReady.value = damp(uReady.value, loaded ? 1 : 0, smoothing, delta);
  }

  /** `finale` lifts the sky above anything the map view shows. */
  update(map: number, lift: number): void {
    this.material.uniforms.uGain.value = GAIN_REST + (GAIN_MAP - GAIN_REST) * map + lift;
  }

  dispose(): void {
    this.material.dispose();
  }
}
