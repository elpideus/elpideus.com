---
title: Your star
description: "When were you born?": the star whose light left that year, and the link to send.
---

`/your-star` asks for a year. The camera then turns to a real star whose light left that year and is
arriving now. `/your-star/altair` shows one star to whoever was sent the link.

## The list

`src/lib/content/yourStars.ts` holds 243 stars taken from SIMBAD, each known to about a year.
`SpectralClass` decides the colour. No star of the map, and no companion of one, is in it, and the
names are kept out of `starNames.ts`. Do not type years or distances by hand.

## Matching

`src/lib/yourStar.ts` does the arithmetic. `findYourStar` returns a `StarMatchKind`:

| Kind | Meaning |
| --- | --- |
| `Exact` | One or more stars fit the year, brightest first. |
| `Nearest` | None does. The closest distance answers. |
| `TooYoung` | Born too recently for any star in the list. |
| `Farther` | Older than the list reaches. |

`yearLightLeft` and `yearLightArrives` are computed at the moment of asking. `isNakedEye` uses
magnitude 6, and `risesOverOstuni` uses the latitude 40.73.

## The page

`src/components/your-star`:

| File | Job |
| --- | --- |
| `YourStar.tsx` | The dialog. Which face it shows is decided by the address. |
| `AskYear.tsx`, `yearDial.ts` | The large year: drag, wheel, keys or typing. |
| `StarWords.tsx` | What is said about a star, to the asker or to a friend. |
| `SendStar.tsx` | The share sheet, or the clipboard. |
| `Portfolio.tsx` | One link into the site, for a stranger. |
| `MeetStar.tsx` | Hands the star named in the address to the sky. |
| `view.ts` | The address as state, and the store. |

The words are in `src/lib/content/yourStarCopy.ts`. The accent of the page is the star's colour.

`Epilogue.tsx` loads the component, and the list with it, only when someone is about to ask. On the
desktop the question is asked with the map pulled back behind it.

## Privacy

The birth year stays in the memory of the page. It is not in the address, not in the history entry,
not in storage and not sent anywhere. The link names the star only, and so does the shared text.

## The sky

`state/guestStar.ts` carries the star to the camera. `src/lib/three/guest.ts` puts it far outside
the map, gives it the look of the map's star of the same class, and turns the sky to its real right
ascension and declination. The map's own stars are hidden while it is up.

## Cards and search

| File | Job |
| --- | --- |
| `your-star/page.tsx` | The question, with its readable twin. |
| `your-star/[slug]/page.tsx` | One star. An unknown slug is a 404. |
| `your-star/card/route.ts` | The card of the question. |
| `your-star/[slug]/card/route.ts` | A star's card, drawn on first request. |
| `src/lib/seo/yourStar.ts` | Metadata. Single star pages are `noindex`. |
| `src/lib/seo/yourStarCard.tsx` | The poster, 1200 by 630: name and distance, no year. |
| `src/lib/seo/yourStarSky/*.jpg` | The star on it: one photograph of the sky per spectral class. |
| `src/lib/seo/yourStarColours.ts` | The page's accent: the same colours the sky uses. |

The words are drawn over the photograph when a card is first asked for, and `sharp` sends the whole
as a JPEG of about 60 KB. The two typefaces are in `src/lib/seo/yourStarFont`, with their licence.
After changing how a star looks, take the photographs again with the site running:

```bash
node scripts/previews.mjs http://localhost:3000 --stars
```
