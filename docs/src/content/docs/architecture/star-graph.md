---
title: The star graph
description: How stars, links and sections are described in data.
---

The map lives in `src/lib/graph`.

## Vocabulary

`types.ts` defines the enums the rest of the code speaks in.

| Enum | Meaning |
| --- | --- |
| `StarId` | Stable identifier of every star. |
| `StarDepth` | `Primary` (a section, part of the journey) or `Satellite`. |
| `StarClass` | `Anchor`, `Sequence`, `Beacon`, `Dormant`, `Satellite`. |
| `LinkKind` | `Spine`, `Branch`, `Whisper`. |
| `PanelKind` | Which section body a star shows. |

It also defines `Vec3`, `StarNode` and `StarLink`.

`StarClass` describes what a star stands for. It does not drive how it is drawn: that is
`STAR_LOOKS` in `src/lib/three/starLooks.ts`, one record per real star.

## Nodes

`nodes.ts` holds `STARS`: name, section, tagline, depth, class, panel, position, radius and colour.
`JOURNEY` fixes the order of the nine section stars. The positions are hand authored, a long zigzag
along negative Z, hundreds of radii apart, so that from one star the next is a point of light.

A project satellite is written as Betelgeuse plus an offset. `src/lib/three/world.ts` reads that
offset in the frame of a camera arriving at the parent, so the projects surround Betelgeuse
whichever way the camera came in.

The colour of a star is also the site's accent: it is written to `--star` while that star is in
focus.

## Links

Links are derived where possible:

- one `Spine` between consecutive journey stars;
- one `Branch` from Betelgeuse to each satellite;
- six `Whisper` links added by hand.

How bright each kind is depends on the view. See `src/lib/three/objects/Links.ts`.

## Helpers

`getStar`, `satellitesOf`, `journeyIndexOf`, `starSlug`, `starFromSlug` and `starByRef` are all in
`nodes.ts`. `ref` is what ties a satellite to its project slug.

## Depth rules

Scroll and the arrow keys walk `JOURNEY` only. Focusing a satellite keeps the journey index of its
parent, and stepping from a satellite returns to that index.
