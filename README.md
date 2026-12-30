# elpideus.com

The personal site of [Stefan Narcis Cucoranu](https://github.com/elpideus), built as a scroll
driven 3D star map: every section is a star, the stars form a constellation, and scrolling flies
between them.

Live at [elpideus.com](https://elpideus.com).

## What is in here

- A WebGL sky (three.js): a photograph of the Milky Way, nine section
  stars with eight project satellites, their companions and the lines between them.
- A DOM layer carrying every readable word, so it stays selectable and accessible.
- A separate build for phones and tablets.
- English, Italian and Romanian, each with its own addresses, changed on the spot without loading
  the sky again.
- An eclipse that reports real loading and waits for a click, optional sound, an ending, and
  [Your star](https://elpideus.com/your-star): the star whose light left the year you were born.
- A curriculum generated as an ATS friendly PDF, in the same three languages.
- Live YouTube statistics that fall back silently to static values when the API is unavailable.
- A documentation site in `docs/`, built with Astro Starlight.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run docs:dev     # documentation
```

Configuration is optional. Copy `.env.example` to `.env.local` to enable live channel statistics
(`YOUTUBE_API_KEY`) and contact form delivery (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`). Without them
the site still runs, with static numbers and a contact form that points at email instead.

## Controls

On a desktop. On a phone or tablet the page scrolls, and taps fly.

| Input | Result |
| --- | --- |
| Scroll | Read the scene, then travel to the next or previous one |
| Drag | Orbit the star |
| Shift, control or command plus scroll | Move closer or further |
| Click a star | Fly to it |
| Left and right arrows, home, end | Change scene |
| Up and down arrows, page keys, space | Read, then travel |
| `M` | The whole map |
| Escape | Leave the ending or the map, or go from a project to its parent |

Sound is off until you ask for it, at the opening or with the control in the corner.

## Structure

```
src/app          Next.js App Router: the pages, API routes, metadata
src/components   canvas/ (WebGL), overlay/, sections/, ui/, mobile/, opening/, sound/,
                 ending/, your-star/, language/, seo/, lost/
src/lib          graph/ (the map), content/ (facts, and words per language), i18n/, state/,
                 three/, audio/, hooks/, seo/, cv/
scripts          previews.mjs, seo.mjs, favicon.mjs
docs             Astro Starlight documentation
public           media/ (projects), sky/, eclipse/, audio/, brand/
```

Deeper explanations live in [`docs/`](./docs). Contributor and agent notes live in
[`AGENTS.md`](./AGENTS.md) and [`.agents/`](./.agents).

## Stack

Next.js 16, React 19, TypeScript, three.js,
Zustand, Tailwind CSS v4, `@react-pdf/renderer`, Astro Starlight.

## License

GNU General Public License v3.0 or later. See [LICENSE](./LICENSE).

The code is free to reuse. The written content, the curriculum and the project imagery are personal
material: please do not republish them as your own.
