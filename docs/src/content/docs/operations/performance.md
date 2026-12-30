---
title: Performance
description: Where the frame budget goes and how the site protects it.
---

Nothing here is a measurement. These are the limits the code sets.

## One sky, two settings

`CosmosSetting` in `src/lib/three/cosmos.ts`:

| Setting | Desktop (`Stage.tsx`) | Phone (`MobileStage.tsx`) |
| --- | --- | --- |
| Draws to | Float buffer, then bloom | Straight to the screen |
| Milky Way | 4096 pixels wide | 2048 |
| Far stars | 9000 | 1900 |
| Field and dust | All | 0.42 of it |
| Noise volume | 128 | 64 |
| Most pixels | 4,200,000 | 1,150,000 |
| Most pixel ratio | 2 | 2 |

## Adaptive resolution

`governor.ts` measures frame times in windows of 40 frames. When more than 30 percent of them are
late, resolution steps down through 1, 0.86, 0.74, 0.62 and 0.52. It steps back up only after nine
quiet seconds, and only during a flight, where nobody can see it. On the desktop the pipeline never
reallocates its buffers for this: it draws into part of them. On a phone the canvas itself is given
fewer pixels.

## Doing less

- Shaders are compiled and the noise baked before the first frame. The waiting is done by
  `src/lib/three/compile.ts`, because three's `compileAsync` cannot be called off when the sky is
  taken down in the middle of it.
- The sky is uploaded in strips.
- A star draws its surface only when its disc is large enough to show it. Companions appear only
  then too.
- All links are one instanced draw.
- While the opening waits for a click, one frame a second is drawn (`useAsleep`, `SkyCanvas`).
- Sound files are fetched only once someone turns sound on.
- The ending and Your star are loaded when they are about to be needed.
- Pages are finished files, made ahead of time. Nothing is computed for a visitor.
- A visitor downloads one language. The other two arrive only when they are chosen.

## Avoiding React in the hot path

Per frame values are plain objects: `flight`, `finale`, `viewIntent`, `pull`, the anchors. React
runs when the focused or hovered star changes, not while the camera moves.

## Device profile

`useDeviceProfile` reads memory and cores and picks an `EffectTier`. Only the 404 uses it, for its
effects and pixel ratio. The map measures its own frames instead.

System preferences are not read. Reduced motion, contrast and data saving change nothing: the site is
the same for everyone.

## Media

Images go through `next/image` with AVIF and WebP. The YouTube player is mounted only after a
click.
