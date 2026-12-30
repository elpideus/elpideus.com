---
title: Content model
description: Where every word on the site lives.
---

Copy lives in `src/lib/content`, as typed modules rather than markdown, so it is checked by the
compiler and imported by the components that render it. Never write visitor facing prose inside a
component.

Facts and words are kept apart. A date, a link, a picture or the list of tools in a project is the
same in every language, so it is written once. What is said about it is written once per language.

## Facts

| Module | Contents |
| --- | --- |
| `profile.ts` | Name, address, birth date. Age is computed from it. |
| `links.ts` | Social links and the address of the site. |
| `journey.ts` | Two timelines, engineering and craft: which chapters, which years. |
| `projects.ts` | Project records: links, stack, dates, pictures. |
| `kit.ts` | The toolkit, and which projects a tool is in. |
| `passions.ts`, `studio.ts` | The four passions; the channel, its reel and fallback statistics. |
| `starlight.ts` | Distances of the stars and the years worked out from them. |
| `ending.ts` | The timing of the ending. |
| `credits.ts` | Music, sound, sky and typeface credits. |
| `yourStars.ts`, `yourStarCopy.ts` | The stars of [Your star](/architecture/your-star/). |
| `orbitals.ts` | Companions and planets around the stars. |
| `starNames.ts` | Real names of background stars. |

## Words

One folder per language: `en`, `it`, `ro`. Each has the same files.

| Module | Contents |
| --- | --- |
| `interface.ts` | The frame, the map, the player, the opening, the sound control, the 404. |
| `story.ts` | What Stefan says in the first person: the letter, the timeline, the toolkit, contact. |
| `projects.ts` | What each project is for and how it works, by slug. |
| `sky.ts` | Everything about light, years and stars, the ending and the credits. |
| `titles.ts` | Scene titles, and the title of each page. |
| `pages.ts` | Descriptions and labels for search engines. Never sent to a browser. |

`copy.ts` joins the two. A component reads the result with `useCopy()`, code on the server with
`copyIn(language)` from `server.ts`. See [Languages](/content/languages/).

## Conventions

- Nothing derived is stored. Ages, years and link labels are computed.
- A sentence with a number or a name in it is a function. Languages build it differently.
- Enums describe states with more than two options, such as `ProjectStatus` or `Track`.
- Media paths point at `public/media/<project-slug>/`.
- No em-dashes.
