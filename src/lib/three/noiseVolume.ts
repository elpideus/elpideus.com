/**
 * The baked noise volume, filled by the GPU a few slices at a time.
 *
 * See `shaders/volume.ts` for what it holds and why it exists. Baking is spread
 * over frames so the loader above it keeps moving.
 */

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  RepeatWrapping,
  ShaderMaterial,
  WebGL3DRenderTarget,
  type WebGLRenderer,
} from "three";

import { screenTriangle } from "./objects/screenTriangle";
import { VOLUME_FRAGMENT, VOLUME_VERTEX } from "./shaders/volume";

const SLICES_PER_FRAME = 16;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export class NoiseVolume {
  private readonly target: WebGL3DRenderTarget;
  private readonly material = new ShaderMaterial({
    vertexShader: VOLUME_VERTEX,
    fragmentShader: VOLUME_FRAGMENT,
    uniforms: { uSlice: { value: 0 } },
    depthTest: false,
    depthWrite: false,
  });
  readonly mesh = new Mesh(screenTriangle(), this.material);
  private readonly camera = new OrthographicCamera();

  constructor(private readonly size: number) {
    this.target = new WebGL3DRenderTarget(size, size, size, {
      minFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,
      wrapS: RepeatWrapping,
      wrapT: RepeatWrapping,
      depthBuffer: false,
      generateMipmaps: false,
    });
    this.target.texture.wrapR = RepeatWrapping;
    this.mesh.frustumCulled = false;
  }

  get texture() {
    return this.target.texture;
  }

  async bake(renderer: WebGLRenderer): Promise<void> {
    const { size, target, material } = this;
    for (let slice = 0; slice < size; slice += 1) {
      const previous = renderer.getRenderTarget();
      // Only the last slice may build the mip chain, or it is rebuilt every time.
      target.texture.generateMipmaps = slice === size - 1;
      material.uniforms.uSlice.value = (slice + 0.5) / size;
      renderer.setRenderTarget(target, slice);
      renderer.render(this.mesh, this.camera);
      renderer.setRenderTarget(previous);
      if (slice % SLICES_PER_FRAME === SLICES_PER_FRAME - 1) await nextFrame();
    }
  }

  dispose(): void {
    this.target.dispose();
    this.material.dispose();
  }
}
