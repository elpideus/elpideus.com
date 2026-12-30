---
title: Discovery
description: How a canvas gets found: routes, structured data, social cards and llms.txt.
---

A WebGL scene is a blank page to anything that does not run a GPU. Search engines, AI overviews
and language models all read HTML, so the map ships a second, readable copy of itself alongside
the scene. Nothing here changes what a visitor sees.

## Every star is a URL

`src/lib/seo/routes.ts` is the single table of addresses. Sections use their own word, satellites
nest under their parent because that is where they sit on the map and because a search engine
reads the same hierarchy out of the path.

| Star | English | Italian | Romanian |
| --- | --- | --- | --- |
| Sirius | `/` | `/it` | `/ro` |
| Vega | `/about` | `/it/chi-sono` | `/ro/despre-mine` |
| Polaris | `/trajectory` | `/it/percorso` | `/ro/parcurs` |
| Betelgeuse | `/projects` | `/it/progetti` | `/ro/proiecte` |
| Rigel | `/studio` | `/it/studio` | `/ro/studio` |
| Antares | `/toolkit` | `/it/strumenti` | `/ro/instrumente` |
| Aldebaran | `/passions` | `/it/passioni` | `/ro/pasiuni` |
| Proxima Centauri | `/journal` | `/it/diario` | `/ro/jurnal` |
| Canopus | `/contact` | `/it/contatti` | `/ro/contact` |
| Satellites | `/projects/<slug>` | `/it/progetti/<slug>` | `/ro/proiecte/<slug>` |
| Your star | `/your-star` | `/it/la-tua-stella` | `/ro/steaua-ta` |

A star is found under any language's word for it, and an address that mixes them, such as
`/it/about`, is sent on permanently to the right one. So are `/en/...`, capitals, and
`www.elpideus.com`: every page has exactly one address.

The map does not navigate between them. `usePathRoute` writes the path with
`history.replaceState` when focus changes, and flies to whatever the path names on a cold load or
a back press. Entries are replaced rather than pushed, because the map is a place rather than a
stack of pages. The title of the window follows.

Links shared before this existed still work: a `#about` fragment is translated to `/about` once on
entry and never written again.

## Pages are files

There are two builds and three languages, and every combination of a star, a build and a language is
made ahead of time and kept near the visitor. The tree is `src/app/[build]/[language]`, and neither
part of it is ever in an address: `next.config.ts` rewrites a public address to the right file, by the
`user-agent` header for the build and by the path for the language. There is no proxy, because one
would have to run before every page.

There is no `Vary: User-Agent` header, on purpose. The two builds are different files behind the rewrite,
so a cache cannot mix them up, and that header would make Vercel keep one copy per browser version.
What a search engine reads is the same in both: the twin, the title, the description and the structured
data. Keep it that way, because Google reads the site as a phone.

They are made again once a day (`revalidate`), since ages and years are worked out from today.

`src/app/[build]/[language]/(map)/layout.tsx` mounts the canvas. A layout is the one part of the tree
Next.js keeps across a navigation, so a route change can never tear the scene down mid flight. The
page under it carries only the readable twin of its star.

## The same page in three languages

Each page names itself as canonical and names its two translations with `hreflang`, in its head and in
the sitemap, plus English as `x-default`. A pair only counts when both sides name each other, so all of
it comes from one function (`src/lib/seo/addresses.ts`).

## The readable twin

`src/components/seo/StarDocument.tsx` server renders the section's real copy: same words, same
links, same order as the panel. It is clipped to a single pixel, and marked `inert` and
`aria-hidden` because the overlay panels are already the accessible copy of that text. Without
that, a screen reader would read the site twice and the keyboard would tab through invisible
links.

Every word comes from `src/lib/content`, so the document cannot drift from the panels.

A page should be mostly about its own star, or a search engine takes it for a copy of the others. On
the desktop only the scene in view is on the page. The phone build has all nine under each other, so
what they say under their titles is mounted when the visitor asks to come in (`useComingIn` in
`mobile/Scene.tsx`), which a search engine never does. What the loader says is marked
`data-nosnippet`, so that no result quotes it.

Every page has one `h1`, and it belongs to the scene: its title on the desktop, the name at the top
of the page on a phone. The twin therefore starts at `h2`.

## Structured data

`src/lib/seo/jsonLd.ts` emits one `@graph` per page. Entities carry stable `@id` values
(`#person`, `#website`), so all pages describe one person rather than many strangers:

- `Person`, with `sameAs` pointing at every social account, `knowsAbout` built from the toolkit,
  and `seeks` carrying the availability line.
- `WebSite`, with the licence and the author.
- A page node typed to what the star holds: `ProfilePage`, `CollectionPage`, `ContactPage` or
  `AboutPage`, each with a `BreadcrumbList`.
- `SoftwareSourceCode` for a project with a public repository, `WebSite` or `CreativeWork` for the
  others, plus an `ItemList` on the projects page. Not `SoftwareApplication`: Google takes that for an
  entry in a shop, and reports the missing price and ratings as errors.
- `VideoObject` for the video in the studio, with the dates YouTube gives.

The identifiers are the same in every language. Nothing is claimed there that the site does not say.

## Link previews

`public/previews` holds one finished JPEG per star and language, 1200 by 630, and
`src/lib/seo/previews.ts` names the right one for a star's metadata. They are photographs of the site itself: the star as it stands in
its scene, with the title set in the site's own type.

They are files because a real frame of sky weighs about a megabyte as the PNG that `ImageResponse`
returns, and messengers drop previews that heavy. That also means they do not follow the copy by
themselves. After changing the sky, a title or the list of projects, take them again with the site
running:

```bash
node scripts/previews.mjs http://localhost:3000
```

The script needs `playwright-core` and a Chromium with a GPU. Its header lists the two variables that
say where they are.

## Machine readable copies

| Route | What it is |
| --- | --- |
| `/llms.txt` | The index: what the site is, one line per star, all outbound links. In English. |
| `/llms-full.txt` | Every word on the site as one markdown file. |
| `/sitemap.xml` | One entry per page and language, with its translations, its date and its pictures. |
| `/robots.txt` | Open to search engines and to AI crawlers, both named explicitly. |
| `/stefan-narcis-cucoranu-cv.pdf` | The [curriculum](/services/curriculum/), in three languages. |

Both `llms` routes are generated from `src/lib/content` and cached for a day.

## What stays out

The 404 and the single stars of [Your star](/architecture/your-star/) carry `noindex`. The API is
closed to crawlers, apart from the old address of the curriculum, which leads to the new one.

There are no keywords, priorities or frequencies: search engines ignore them.

## After a content change

Routes, structured data, the sitemap and both `llms` files all read the content modules. Two things do
not follow by themselves:

- `REVISED` in `src/lib/seo/revised.ts`, the date every page says it was last changed.
- The link previews, which are pictures and have to be taken again.

Then read the whole site the way a search engine does, against a production build:

```bash
node scripts/seo.mjs http://localhost:3000
```

It asks for every page in the sitemap and every link on them, and reports lengths, doubles, wrong
canonical addresses, translations that do not name each other, broken links, unreadable structured data
and missing or heavy pictures.
