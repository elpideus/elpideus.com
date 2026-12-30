---
title: Languages
description: How the site speaks English, Italian and Romanian, and how to add another.
---

The site is written in the three languages Stefan speaks. English is the default and keeps the short
addresses it always had. The others live under their code and go on in their own words:
`/projects/orither`, `/it/progetti/orither`, `/ro/proiecte/orither`.

## Who gets which language

The address decides. `/it` is Italian for everybody, so a link opens in the language it was sent in.

Nobody is moved because of the language of their browser. A search engine would only ever be shown
one of the three then, and a visitor would be corrected about something they never said. A choice
made on the loading screen or in the map is remembered in the browser (`src/lib/i18n/choice.ts`), and
applies when the same person opens an address that names no language. A small script in the head
follows it before anything is painted.

## Changing it

`LanguageProvider` holds the words. A page arrives with one language in it, and `speak(language)`
fetches another, changes everything on screen at once, sets `<html lang>` and rewrites the address.
Nothing is loaded again and the sky never stops: a reload would put the visitor back in front of the
eclipse.

- In a component: `const copy = useCopy()`.
- On the server: `copyIn(language)` and `pagesIn(language)`.
- In a browser but outside React: `spokenLanguage()`, which reads `<html lang>`.

Anything worked out from words and kept (a ref, a memo, text written straight to an element) has to
follow a change. Mark the few texts that are in view at that moment with `data-spoken`, and they
brighten into their new words.

Each language is a file of its own in the build. `src/lib/content/server.ts` imports all of them and
must never be reachable from a client component; `server-only` enforces that.

## Adding a language

1. Add it to `Language` and `LANGUAGES` in `src/lib/i18n/language.ts`. The compiler lists the rest.
2. Copy `src/lib/content/en` and `src/lib/cv/en.ts`, and translate them. The type is whatever English
   has, so nothing can be forgotten.
3. Give it its words for the addresses in `src/lib/seo/routes.ts`.
4. Add its component next to `src/components/language/Italian.tsx`.
5. Check that the typeface, the card typeface (`src/lib/seo/yourStarFont`) and the one in the
   curriculum (`src/lib/cv/font`) have its letters.
6. Take the link previews: `node scripts/previews.mjs`.
7. Run `node scripts/seo.mjs` against a production build.

## Writing in one

- Write it, do not translate it. The first person is Stefan, and he reads all three.
- Everything that is said about a year has to stay exactly as true as in English. The lines about the
  far stars hold across the whole uncertainty of their distance.
- Scene titles are set very large. One word, twelve letters at most.
- Romanian puts "de" between a number and its noun from 20 on. Italian star names need an article in
  a sentence. Both are handled in `sky.ts`, not by avoiding the sentence.
