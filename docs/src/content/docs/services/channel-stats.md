---
title: Channel statistics
description: Live YouTube numbers, with a fallback that never shows a visitor an error.
---

`GET /api/youtube` returns subscriber, view and upload counts.

## Behaviour

1. With no `YOUTUBE_API_KEY`, the route returns the static fallback. This is a normal state for a
   local checkout, not an error.
2. With a key, it calls the YouTube Data API v3, resolving `YOUTUBE_CHANNEL_ID` if set and the
   `@elpideus` handle otherwise.
3. Any failure (network, quota, malformed response) is logged on the server and answered with the
   fallback payload.

The key never reaches the browser, and the response is cached for an hour so traffic cannot burn
the quota.

## On the client

`useChannelStats` starts from the fallback, then upgrades if the route answers with live numbers.
Failures go to `console.error` only. The visitor sees plausible numbers either way, which is the
point: a third party outage must never become visible damage on a personal site.

The numbers are said as a sentence by `channelSentence` in `src/lib/content/studio.ts`, rounded down
so it stays true between updates: "more than 1,400", "more than a million".
