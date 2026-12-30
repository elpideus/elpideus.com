/**
 * What is under the pointer.
 *
 * Everything clickable here is round on screen and its position is already
 * known in pixels, so this is a distance check rather than a raycast. It also
 * lets a target be as large as it is useful: a project star is a few pixels
 * wide, and nobody should have to aim for it.
 *
 * Order matters more than distance. Stars that lead somewhere win over
 * companions, which win over the background; and the background only answers at
 * rest, because navigation must never compete with decoration.
 */

import { Quaternion, Vector3, type PerspectiveCamera } from "three";

import { designationForSlot, SKY_DESIGNATION_COUNT } from "@/lib/content/starNames";
import { STARS } from "@/lib/graph/nodes";
import { StarDepth, type StarId } from "@/lib/graph/types";
import { readAnchor } from "@/lib/state/anchors";
import { clearSkyHover, readSkyHover, setSkyHover } from "@/lib/state/sky";

import type { Cosmos } from "./cosmos";
import { sceneFrame, sceneUniforms } from "./frame";
import { DebrisDisc } from "./objects/DebrisDisc";

/** Extra room around a star, and the least a target may measure, in CSS pixels. */
const STAR_MARGIN = 12;
const STAR_LEAST = 30;
const BODY_MARGIN = 6;
const BODY_LEAST = 15;
/** Background stars: how close to aim, and how far before one is let go. */
const SKY_REACH = 11;
const SKY_HOLD = 19;
/** No background names this close to a star of the map. */
const SKY_KEEP_OUT = 60;

export interface Pointer {
  x: number;
  y: number;
  /** False when something of the interface is under the pointer instead. */
  overCanvas: boolean;
}

const ray = new Vector3();
const point = new Vector3();
const inverse = new Quaternion();

export class Picker {
  star: StarId | null = null;
  body: string | null = null;
  private readonly slots: number;

  constructor(private readonly cosmos: Cosmos) {
    this.slots = Math.min(cosmos.farStars.directions.length / 3, SKY_DESIGNATION_COUNT);
  }

  update(pointer: Pointer, camera: PerspectiveCamera, focus: StarId, busy: boolean): void {
    this.star = null;
    this.body = null;
    if (!pointer.overCanvas || busy) {
      clearSkyHover();
      return;
    }
    this.star = this.findStar(pointer, focus);
    if (this.star === null) this.body = this.findBody(pointer, camera);
    if (this.star === null && this.body === null) this.findBackground(pointer);
    else clearSkyHover();
  }

  private findStar(pointer: Pointer, focus: StarId): StarId | null {
    let best: StarId | null = null;
    let closest = Infinity;
    const onMap = sceneFrame.map > 0.5;
    const covered = this.coveredFrom(pointer);
    for (const star of STARS) {
      // The star in front of you is not a place to go, except from above.
      if (star.id === focus && !onMap) continue;
      if (onMap && star.depth !== StarDepth.Primary) continue;
      const anchor = readAnchor(star.id);
      if (!anchor?.visible || anchor.distance > covered) continue;
      const distance = Math.hypot(anchor.x - pointer.x, anchor.y - pointer.y);
      if (distance > Math.max(anchor.radius + STAR_MARGIN, STAR_LEAST)) continue;
      // Measured from the edge, so a small star in front of a large one is reachable.
      const depth = Math.max(distance - anchor.radius, 0) + anchor.radius * 0.02;
      if (depth < closest) {
        closest = depth;
        best = star.id;
      }
    }
    return best;
  }

  /** How far away the nearest disc under the pointer is. Nobody means a star behind it. */
  private coveredFrom(pointer: Pointer): number {
    let nearest = Infinity;
    for (const { id } of STARS) {
      const anchor = readAnchor(id);
      if (!anchor?.visible || anchor.distance >= nearest) continue;
      const distance = Math.hypot(anchor.x - pointer.x, anchor.y - pointer.y);
      if (distance < anchor.radius) nearest = anchor.distance;
    }
    return nearest;
  }

  private findBody(pointer: Pointer, camera: PerspectiveCamera): string | null {
    let best: string | null = null;
    let closest = Infinity;
    for (const { data, body } of this.cosmos.companions.bodies) {
      if (!body.visible) continue;
      if (body instanceof DebrisDisc) {
        if (best === null && this.overDisc(pointer, camera, body)) best = data.id;
        continue;
      }
      const anchor = readAnchor(data.id);
      if (!anchor?.visible) continue;
      const distance = Math.hypot(anchor.x - pointer.x, anchor.y - pointer.y);
      if (distance > Math.max(anchor.radius + BODY_MARGIN, BODY_LEAST) || distance >= closest) continue;
      closest = distance;
      best = data.id;
    }
    return best;
  }

  /** Where the pointer's ray crosses the ring's plane, and whether dust is there. */
  private overDisc(pointer: Pointer, camera: PerspectiveCamera, disc: DebrisDisc): boolean {
    const { width, height } = sceneFrame;
    ray
      .set((pointer.x / width) * 2 - 1, 1 - (pointer.y / height) * 2, 0.5)
      .unproject(camera)
      .sub(camera.position);
    inverse.copy(disc.quaternion).invert();
    ray.applyQuaternion(inverse);
    point.copy(camera.position).sub(disc.position).applyQuaternion(inverse);
    const t = -point.y / ray.y;
    if (!(t > 0)) return false;
    point.addScaledVector(ray, t);
    const share = Math.hypot(point.x, point.z) / disc.radius;
    return share > 0.48 && share < 0.8;
  }

  private findBackground(pointer: Pointer): void {
    for (const star of STARS) {
      const anchor = readAnchor(star.id);
      if (!anchor?.visible) continue;
      const distance = Math.hypot(anchor.x - pointer.x, anchor.y - pointer.y);
      if (distance < anchor.radius + SKY_KEEP_OUT) {
        clearSkyHover();
        return;
      }
    }

    const { width, height } = sceneFrame;
    const lens = sceneUniforms.uSkyLens.value;
    const turn = sceneUniforms.uSkyRotation.value;
    ray
      .set(
        ((pointer.x / width) * 2 - 1 - lens.z) * lens.x,
        (1 - (pointer.y / height) * 2 - lens.w) * lens.y,
        -1,
      )
      .applyMatrix3(turn)
      .normalize();

    const { directions } = this.cosmos.farStars;
    const held = readSkyHover().key;
    const pixel = (lens.y * 2) / height;
    let best = -1;
    let bestCos = Math.cos(SKY_REACH * pixel);
    let holds = false;
    for (let i = 0; i < this.slots; i += 1) {
      const cos =
        directions[i * 3] * ray.x + directions[i * 3 + 1] * ray.y + directions[i * 3 + 2] * ray.z;
      if (cos > bestCos) {
        bestCos = cos;
        best = i;
      }
      if (held === String(i) && cos > Math.cos(SKY_HOLD * pixel)) holds = true;
    }
    const chosen = best >= 0 ? best : holds ? Number(held) : -1;
    const name = chosen >= 0 ? designationForSlot(chosen) : null;
    if (!name) {
      clearSkyHover();
      return;
    }

    // The same turn backwards: a rotation's transpose is its inverse.
    const e = turn.elements;
    const x = directions[chosen * 3];
    const y = directions[chosen * 3 + 1];
    const z = directions[chosen * 3 + 2];
    const depth = -(e[6] * x + e[7] * y + e[8] * z);
    const across = (e[0] * x + e[1] * y + e[2] * z) / depth / lens.x + lens.z;
    const up = (e[3] * x + e[4] * y + e[5] * z) / depth / lens.y + lens.w;
    setSkyHover(
      String(chosen),
      name.primary,
      name.aliases,
      (across * 0.5 + 0.5) * width,
      (0.5 - up * 0.5) * height,
    );
  }
}
