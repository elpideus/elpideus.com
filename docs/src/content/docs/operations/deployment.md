---
title: Deployment
description: Building, hosting and what needs configuring in production.
---

## Build

```bash
npm run build
npm run start
```

The pages are made ahead of time, one per star, language and build, and refreshed once a day.
`next.config.ts` picks the build from the user agent. The API routes run on Node.js.

`www.elpideus.com` is redirected to `elpideus.com` by the application, so both names have to point at
it.

## Hosting

Vercel is the intended target: the App Router, the image optimiser and the cached route handlers
all work without configuration there. Any Node host works too, since nothing depends on platform
specific APIs.

## Environment in production

| Variable | Effect if missing |
| --- | --- |
| `YOUTUBE_API_KEY` | Static channel numbers, logged once per request on the server. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL` | The contact form reports it cannot deliver and points at the email address. |
| `LASTFM_API_KEY`, `LASTFM_USERNAME` | The GitHub now playing card shows its off air state. |

## Analytics

`@vercel/analytics` is mounted in the root layout, by `src/components/seo/Visits.tsx`. Stars are
counted as page views because `usePathRoute` writes the path through the history API and Next.js
reports that to the router, so the numbers describe sections rather than one endless visit to `/`.

The pages of "Your star" are counted together, whatever the star. The star somebody was shown
gives away roughly when they were born, so its name is never reported.

Speed Insights is a separate switch in the Vercel dashboard and is not wired yet. Turn it on there
first, then add `@vercel/speed-insights`: field Core Web Vitals are a ranking input, and the map
is a WebGL scene, so the real numbers are worth having.

## Documentation site

`docs/` is a separate package and builds independently:

```bash
npm run docs:build
```

It is intended for a subdomain, so nothing in the main bundle grows when the documentation does.
