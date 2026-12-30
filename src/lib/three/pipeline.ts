/**
 * The desktop's film lab: float scene, bloom, one developing pass.
 *
 * Every buffer is made once at the full size of the canvas and never resized
 * while the resolution adapts. A slower machine draws into a smaller corner of
 * the same buffers, so changing resolution costs nothing and cannot stutter,
 * which is what makes it safe to do while someone is watching.
 */

import {
  AdditiveBlending,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Camera,
  type IUniform,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from "three";

import { compile } from "./compile";
import { applyBuffer } from "./lens";
import { sceneUniforms } from "./frame";
import { screenTriangle } from "./objects/screenTriangle";
import { DEVELOP_FRAGMENT, DOWN_FRAGMENT, POST_VERTEX, UP_FRAGMENT } from "./shaders/post";

const LEVELS = 6;
/** Light above this blooms, in linear units. The surface of a star sits just under it. */
const THRESHOLD = 0.82;
/** Share of each wider glow that is added to the one below it. */
const SPREAD = [0.85, 0.8, 0.74, 0.66, 0.58];
const GLOW = 0.2;

interface Buffer {
  readonly target: WebGLRenderTarget;
  readonly texel: Vector2;
  readonly area: Vector2;
}

function pass(fragmentShader: string, uniforms: Record<string, IUniform>, adds = false): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: POST_VERTEX,
    fragmentShader,
    uniforms,
    blending: adds ? AdditiveBlending : NoBlending,
    transparent: adds,
    depthTest: false,
    depthWrite: false,
  });
}

export class Pipeline {
  private readonly scene: Buffer = this.buffer();
  private readonly levels: readonly Buffer[] = Array.from({ length: LEVELS }, () => this.buffer());
  private readonly camera = new OrthographicCamera();
  private readonly mesh: Mesh;
  private readonly down = pass(DOWN_FRAGMENT, {
    uSource: { value: null as Texture | null },
    uArea: { value: new Vector2(1, 1) },
    uTexel: { value: new Vector2(1, 1) },
    uThreshold: { value: 0 },
  });
  private readonly up = pass(
    UP_FRAGMENT,
    {
      uSource: { value: null as Texture | null },
      uArea: { value: new Vector2(1, 1) },
      uTexel: { value: new Vector2(1, 1) },
      uWeight: { value: 1 },
    },
    true,
  );
  private readonly develop = pass(DEVELOP_FRAGMENT, {
    uSource: { value: this.scene.target.texture },
    uGlow: { value: this.levels[0].target.texture },
    uArea: { value: this.scene.area },
    uGlowArea: { value: this.levels[0].area },
    uAxis: { value: new Vector2(0.5, 0.5) },
    uGlowLevel: { value: GLOW },
    uExposure: sceneUniforms.uExposure,
    uSpeed: sceneUniforms.uSpeed,
    uAge: sceneUniforms.uAge,
    uFrame: { value: 0 },
    uAspect: { value: 1 },
    uGrainSize: { value: 1 },
  });
  private width = 1;
  private height = 1;
  private frame = 0;

  constructor() {
    this.mesh = new Mesh(screenTriangle(), this.develop);
    this.mesh.frustumCulled = false;
  }

  private buffer(): Buffer {
    return {
      target: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
        depthBuffer: false,
      }),
      texel: new Vector2(1, 1),
      area: new Vector2(1, 1),
    };
  }

  /** Size of the canvas in its own pixels. */
  setSize(width: number, height: number, pixelRatio: number): void {
    this.develop.uniforms.uGrainSize.value = Math.max(1, Math.round(pixelRatio * 0.75));
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.scene.target.setSize(width, height);
    this.scene.texel.set(1 / width, 1 / height);
    this.levels.forEach(({ target, texel }, i) => {
      const w = Math.max(Math.ceil(width / 2 ** (i + 1)), 2);
      const h = Math.max(Math.ceil(height / 2 ** (i + 1)), 2);
      target.setSize(w, h);
      texel.set(1 / w, 1 / h);
    });
    this.develop.uniforms.uAspect.value = width / height;
  }

  /** Links the lab's own programs, so its first frame does not wait for them. */
  compile(renderer: WebGLRenderer): Promise<unknown> {
    return Promise.all(
      [this.down, this.up, this.develop].map((material) => {
        this.mesh.material = material;
        return compile(renderer, this.mesh, this.camera);
      }),
    );
  }

  /** `scale` is the share of the full resolution to draw the scene at. */
  render(renderer: WebGLRenderer, scene: Scene, camera: Camera, scale: number): void {
    const width = Math.max(Math.round(this.width * scale), 2);
    const height = Math.max(Math.round(this.height * scale), 2);
    this.open(this.scene, width, height);
    applyBuffer(width, height);

    const clears = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(this.scene.target);
    renderer.clear();
    renderer.render(scene, camera);

    let source = this.scene;
    const { uniforms: down } = this.down;
    this.levels.forEach((level, i) => {
      this.open(level, Math.max(Math.round(width / 2 ** (i + 1)), 1), Math.max(Math.round(height / 2 ** (i + 1)), 1));
      down.uSource.value = source.target.texture;
      down.uArea.value.copy(source.area);
      down.uTexel.value.copy(source.texel);
      down.uThreshold.value = i === 0 ? THRESHOLD : 0;
      this.draw(renderer, this.down, level.target);
      source = level;
    });

    const { uniforms: up } = this.up;
    for (let i = LEVELS - 1; i > 0; i -= 1) {
      up.uSource.value = this.levels[i].target.texture;
      up.uArea.value.copy(this.levels[i].area);
      up.uTexel.value.copy(this.levels[i].texel);
      up.uWeight.value = SPREAD[i - 1];
      this.draw(renderer, this.up, this.levels[i - 1].target);
    }

    this.frame = (this.frame + 1) % 512;
    const lens = sceneUniforms.uSkyLens.value;
    this.develop.uniforms.uAxis.value.set(lens.z * 0.5 + 0.5, lens.w * 0.5 + 0.5);
    this.develop.uniforms.uFrame.value = this.frame;
    this.draw(renderer, this.develop, null);
    renderer.autoClear = clears;
  }

  private open(buffer: Buffer, width: number, height: number): void {
    const { target, area } = buffer;
    target.viewport.set(0, 0, width, height);
    target.scissor.set(0, 0, width, height);
    area.set(width / target.width, height / target.height);
  }

  private draw(renderer: WebGLRenderer, material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.mesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(this.mesh, this.camera);
  }

  dispose(): void {
    this.scene.target.dispose();
    for (const { target } of this.levels) target.dispose();
    this.down.dispose();
    this.up.dispose();
    this.develop.dispose();
  }
}
