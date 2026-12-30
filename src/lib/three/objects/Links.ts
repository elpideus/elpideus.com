/** The constellation's lines, all in one draw. See `shaders/link.ts`. */

import {
  BufferAttribute,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  type ShaderMaterial,
} from "three";

import { LINKS } from "@/lib/graph/nodes";
import { LinkKind, type StarId } from "@/lib/graph/types";

import { damp } from "../math";
import { sceneFrame } from "../frame";
import { LINK_FRAGMENT, LINK_VERTEX } from "../shaders/link";
import { placeOf } from "../world";
import { Laying, layerMaterial } from "./materials";
import { DrawOrder } from "./order";

/** Brightness next to a star, and with the whole map in view. */
const REST: Record<LinkKind, number> = {
  [LinkKind.Spine]: 0.03,
  [LinkKind.Branch]: 0.05,
  [LinkKind.Whisper]: 0,
};
const MAP: Record<LinkKind, number> = {
  [LinkKind.Spine]: 0.3,
  [LinkKind.Branch]: 0,
  [LinkKind.Whisper]: 0.055,
};
/** Brightness of the line being flown along. */
const PATH_LEVEL = 0.16;
const NO_PATH = -10;

export class Links extends Mesh<InstancedBufferGeometry, ShaderMaterial> {
  private pathLevel = 0;

  constructor(direct: boolean) {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3]);

    const count = LINKS.length;
    const looks = new Float32Array(count * 4);
    const rests = new Float32Array(count);
    LINKS.forEach((link, i) => {
      looks[i * 4] = placeOf(link.from).radius;
      looks[i * 4 + 1] = placeOf(link.to).radius;
      looks[i * 4 + 2] = MAP[link.kind];
      looks[i * 4 + 3] = i;
      rests[i] = REST[link.kind];
    });
    const ends = () =>
      new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    geometry.setAttribute("aFrom", ends());
    geometry.setAttribute("aTo", ends());
    geometry.setAttribute("aLook", new InstancedBufferAttribute(looks, 4));
    geometry.setAttribute("aRest", new InstancedBufferAttribute(rests, 1));
    geometry.instanceCount = count;

    super(
      geometry,
      layerMaterial({
        vertexShader: LINK_VERTEX,
        fragmentShader: LINK_FRAGMENT,
        laying: Laying.Light,
        direct,
        uniforms: {
          uPath: { value: NO_PATH },
          uPathLevel: { value: 0 },
          uLines: { value: 1 },
        },
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = DrawOrder.Links;
    this.place();
  }

  /** Projects move when their parent turns to face the camera. */
  place(): void {
    const from = this.geometry.getAttribute("aFrom") as InstancedBufferAttribute;
    const to = this.geometry.getAttribute("aTo") as InstancedBufferAttribute;
    LINKS.forEach((link, i) => {
      placeOf(link.from).position.toArray(from.array, i * 3);
      placeOf(link.to).position.toArray(to.array, i * 3);
    });
    from.needsUpdate = true;
    to.needsUpdate = true;
  }

  /** Lights the line between two stars, if there is one. */
  follow(from: StarId, to: StarId, flying: boolean): void {
    const { uPath, uPathLevel } = this.material.uniforms;
    if (flying) {
      const at = LINKS.findIndex(
        (link) =>
          (link.from === from && link.to === to) || (link.from === to && link.to === from),
      );
      if (at >= 0 && uPath.value !== at) {
        uPath.value = at;
        this.pathLevel = 0;
      }
    }
    this.pathLevel = damp(this.pathLevel, flying ? PATH_LEVEL : 0, 0.02, sceneFrame.delta);
    uPathLevel.value = this.pathLevel;
  }

  /** Scales every line. */
  set lines(level: number) {
    this.material.uniforms.uLines.value = level;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
