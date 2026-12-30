---
title: Overview
description: What the site is, what it is made of and why it is shaped this way.
---

## What this is

The personal site of Stefan Narcis Cucoranu, built as an immersive map of stars rather than a
stack of scrolling sections. Each section of the site is a star; the stars are connected into a
constellation; scrolling travels along that constellation.

## Shape of the experience

- **Depth one stars** are the sections: Origin, About, Trajectory, Projects, Studio, Toolkit,
  Passions, Journal and Contact. Scrolling only ever walks these.
- **Depth two stars** are satellites. Today they are the eight projects around Betelgeuse. They are
  reachable by clicking the star, or by picking the project from its parent panel.
- **Around the map** there is [an opening](/architecture/opening/), optional
  [sound](/architecture/sound/), [an ending](/architecture/ending/) and
  [Your star](/architecture/your-star/).

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js App Router with React 19 |
| 3D | three.js, driven directly |
| State | Zustand for intent, plain modules for per frame data |
| Styling | Tailwind CSS v4 with design tokens in `globals.css` |
| Sound | Web Audio |
| Documents | `@react-pdf/renderer` for the curriculum |
| Docs | Astro Starlight, in `docs/` |

## Design constraints

1. **Two builds, not breakpoints.** The desktop star map is flown with a mouse; touch devices get
   a separate, differently shaped build in `src/components/mobile`, described in
   [the handheld build](/architecture/handheld/). They share content, graph and state, and nothing
   else, so neither has to compromise for the other.
2. **Dark only.** Black and a warm white; the one accent is the colour of the star in focus.
3. **Three languages.** English, Italian and Romanian, each with its own addresses, changed on the
   spot without loading the sky again. See [Languages](/content/languages/).
4. **Silent degradation.** Live data such as channel statistics falls back to static values and
   reports failures to the console, never to the visitor.
