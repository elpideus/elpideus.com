---
title: Design system
description: One typeface, five colours and a few classes.
---

The reasons are in `.agents/direction.md`. The code is `src/app/globals.css`.

## Tokens

Under Tailwind's `@theme`:

| Token | Role |
| --- | --- |
| `--color-void` | The background, `#040404`. |
| `--color-ink` | Text, a warm white. |
| `--color-muted` | Quieter text. |
| `--color-line` | Rules, ink at 16 percent. |
| `--color-star` | The accent: `--star`, the colour of the star in focus. |
| `--ease-expose` | Arrivals. |
| `--ease-travel` | Anything that crosses the screen. |

`--edge` and `--edge-y` set the margins of the frame. The root font size grows on large screens.

## Type

One family, Mona Sans, loaded in `src/app/[build]/[language]/layout.tsx` through `next/font/google` with its width
axis. The title is wide and light.

| Class | Use |
| --- | --- |
| `.type-title` | The name of a scene. |
| `.type-heading` | Headings inside a scene. |
| `.type-lead` | The opening line of a scene. |
| `.type-prose` | Running text. |
| `.type-caption` | Small notes under things. |
| `.type-ui` | Controls. |

The curriculum PDF uses Helvetica, and the share cards of [Your star](/architecture/your-star/)
carry their own two files.

## Other classes

| Class | Use |
| --- | --- |
| `.scrim` | The soft dark behind text, without an edge. |
| `.chrome` | The furniture of the frame. |
| `.exposes` | Children arrive one after another, like light reaching its level. |
| `.button`, `.link`, `.link-inline` | Controls. Light enters from the side of the pointer. |
| `.picture`, `.viewer` | Project pictures and their viewer. |
| `.transit` | A project crossing in front of its star. |
| `.kit`, `.kit-roll` | The toolkit, across the frame and on a phone. |
| `.read-on` | The sign that a scene goes on. |
| `.digit` | A figure in its own cell, so a changing number does not move. |
| `.skip` | The skip link. |

The opening, sound, phone, 404, ending and Your star have stylesheets of their own, in `src/styles`
and beside their components.

## Primitives

`src/components/ui/primitives.tsx`. See [The overlay](/architecture/overlay/). Icons are drawn
inline where they are used. No icon package ships.
