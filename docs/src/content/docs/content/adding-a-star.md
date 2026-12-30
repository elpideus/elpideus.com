---
title: Adding a star
description: Every place that has to learn about a new star.
---

A star is read from several places. Most are typed as `Record<StarId, ...>`, so the compiler points
at what is missing. The preview picture it cannot see.

## The graph

1. Add the identifier to `StarId` in `src/lib/graph/types.ts`.
2. Add a `PanelKind`, unless the star reuses a section body.
3. Describe it in `STARS` in `src/lib/graph/nodes.ts`.
4. A section goes into `JOURNEY` at its place in the scroll order. A satellite gets a `parent`
   instead, and a position written as an offset from it.

## The body

1. Write it in `src/components/sections`, with its words in `src/lib/content`.
2. Register it in the `sceneBody` switch in `src/components/overlay/scenes.tsx`.
3. Register it in `panelBody` in `src/components/mobile/panelBody.tsx`.

## The sky

| What | Where |
| --- | --- |
| How it looks | `STAR_LOOKS` in `src/lib/three/starLooks.ts` |
| How far its light has come | `STAR_DISTANCE` in `src/lib/content/starlight.ts` |
| How the scene is framed (optional) | `SHOTS` in `src/lib/three/shots.ts` |
| Which sky is behind it (optional) | `FRAMING` in `src/lib/three/skyPoses.ts` |
| Where its name stands on the map | `SIDE` in `src/components/overlay/MapView.tsx` |
| When the ending passes it | `FINALE_PASSES` in `src/lib/state/finale.ts` |
| What that sounds like | `src/lib/audio/passes.ts`, and a take of `Cue.Pass` in `cues.ts` |
| What the world was like when its light left | `WORLD_THEN` in each language's `sky.ts` |

Take distances from a catalogue. The site states years worked out from them.

## The address

1. Give a section its word in every language in `src/lib/seo/routes.ts`. A satellite nests under its
   parent by itself. There is no page to add: one route serves every star.
2. Add its title in `titles.ts` and its description in `pages.ts`, in every language.
3. Run `node scripts/previews.mjs` for its picture. See [Discovery](/operations/discovery/).

## Positions

Stars stand hundreds of units apart, so that from one the next is a point of light. Look at the
neighbours in `nodes.ts`, and check the map afterwards: the names must not collide.
