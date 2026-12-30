/**
 * Getting the Milky Way onto the GPU without anyone noticing.
 *
 * The loader animates on top of this, so nothing here may hold the main thread:
 * the download is streamed for honest progress, the image is decoded off the
 * main thread, and the pixels are handed to the GPU in strips, one per frame,
 * instead of thirty two megabytes in a single call.
 *
 * If any of it fails the site must still open. The caller gets `false`, the
 * backdrop keeps its plain dark floor, and the reason is logged.
 */

import {
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
  Texture,
  UnsignedByteType,
  Vector2,
  type WebGLRenderer,
} from "three";

export enum SkyResolution {
  /** 4096 by 2048, for the desktop scene. */
  Full = "full",
  /** 2048 by 1024, for handhelds. */
  Half = "half",
}

/** The second entry is for the few browsers with WebGL 2 but no AVIF. */
const SOURCES: Record<SkyResolution, readonly string[]> = {
  [SkyResolution.Full]: ["/sky/milkyway-4k.avif", "/sky/milkyway-2k.webp"],
  [SkyResolution.Half]: ["/sky/milkyway-2k.avif", "/sky/milkyway-2k.webp"],
};

const STRIPS = 8;
/** Share of the reported progress that is download; decode and upload split the rest. */
const DOWNLOAD_SHARE = 0.8;
const DECODE_SHARE = 0.1;

async function download(url: string, onProgress: (fraction: number) => void): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);

  const total = Number(response.headers.get("content-length")) || 0;
  const reader = response.body?.getReader();
  if (!reader || total === 0) return response.blob();

  const chunks: BlobPart[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onProgress(Math.min(received / total, 1));
  }
  return new Blob(chunks, { type: response.headers.get("content-type") ?? "" });
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export class SkyMap {
  readonly texture = new DataTexture(null, 1, 1, RGBAFormat, UnsignedByteType);
  readonly size = new Vector2(1, 1);
  /** Counts loads, so one that was disposed of cannot finish into the next. */
  private run = 0;

  async load(
    renderer: WebGLRenderer,
    resolution: SkyResolution,
    onProgress: (fraction: number) => void,
  ): Promise<boolean> {
    this.run += 1;
    const run = this.run;
    for (const url of SOURCES[resolution]) {
      try {
        const blob = await download(url, (part) => onProgress(part * DOWNLOAD_SHARE));
        const image = await createImageBitmap(blob, {
          colorSpaceConversion: "none",
          premultiplyAlpha: "none",
        });
        if (run !== this.run) return false;
        onProgress(DOWNLOAD_SHARE + DECODE_SHARE);
        return await this.upload(renderer, image, run, onProgress);
      } catch (error) {
        console.error(`The sky map could not be loaded from ${url}.`, error);
      }
    }
    return false;
  }

  private async upload(
    renderer: WebGLRenderer,
    image: ImageBitmap,
    run: number,
    onProgress: (fraction: number) => void,
  ): Promise<boolean> {
    const { width, height } = image;
    const target = this.texture;
    target.image = { data: null, width, height } as unknown as typeof target.image;
    target.colorSpace = NoColorSpace;
    target.minFilter = LinearFilter;
    target.magFilter = LinearFilter;
    target.wrapS = RepeatWrapping;
    target.wrapT = ClampToEdgeWrapping;
    target.generateMipmaps = false;
    // Storage only: the strips below bring the pixels.
    target.source.dataReady = false;
    target.needsUpdate = true;
    this.size.set(width, height);

    const rows = height / STRIPS;
    const at = new Vector2();
    for (let strip = 0; strip < STRIPS; strip += 1) {
      const piece = await createImageBitmap(image, 0, strip * rows, width, rows);
      if (run !== this.run) return false;
      renderer.copyTextureToTexture(new Texture(piece), target, null, at.set(0, strip * rows));
      piece.close();
      onProgress(
        DOWNLOAD_SHARE + DECODE_SHARE + ((strip + 1) / STRIPS) * (1 - DOWNLOAD_SHARE - DECODE_SHARE),
      );
      await nextFrame();
    }
    image.close();
    return true;
  }

  dispose(): void {
    this.run += 1;
    this.texture.dispose();
  }
}
