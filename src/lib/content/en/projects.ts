/**
 * English: what each project is for, how it works and what its pictures show.
 *
 * The decisions told here come from the projects themselves (see `.agents/content.md`):
 * if one of them changes there, change it here, and in the other languages.
 */

import type { ProjectSlug, ProjectWords } from "../projects";

export const PROJECTS: Readonly<Record<ProjectSlug, ProjectWords>> = {
  orither: {
    period: "November 2026 to now",
    summary: "Your Android phone, on your Linux or Windows computer.",
    brief: "Your Android phone, on your computer",
    body: [
      "Your phone buzzes while you are at the computer. Orither exists so that you can leave it where it is.",
      "Link the phone once, and its messages, calls, notifications, photos, files and screen are a click away, at home or across the world. Its apps open in windows of their own, as if they were installed on the computer. It works the other way too: the phone becomes the computer’s trackpad, keyboard, second screen, speaker, microphone and webcam.",
      "Where a guess could do harm, it refuses instead. When two conversations on the phone have the same name, it sends nothing and says so, because a text to the wrong person cannot be taken back. And when the computer stops listening, the phone’s microphone and camera switch off within seconds, so that they never run for nobody.",
      "It is an open source alternative to Phone Link and KDE Connect, with no account, no ads and no tracking. Every update is signed, and the website comes in ten languages with a one minute film.",
    ],
    standing: "Out now, version 1.0",
    madeWith:
      "The desktop side is written in Rust and TypeScript with Tauri and React, the Android app in Kotlin with Jetpack Compose.",
    pictures: [
      "Orither’s home page: search, the phone’s apps, notifications and chats",
      "The phone’s photos, on the computer",
      "Setting up a phone: what Orither turns on, and nothing else",
    ],
  },
  greenlit: {
    period: "November 2026 to now",
    summary: "A self hosted media library, review room and video editor for studios.",
    brief: "Media library, review room and video editor",
    body: [
      "Footage sits in one app, notes arrive in a chat, the edit lives somewhere else, and posts go out through four more. Greenlit puts all of it in one room, on your own server.",
      "Reviewers pin their notes on the exact frame and greenlight the cut. What is approved is scheduled to Instagram, Facebook, TikTok and YouTube from the same place.",
      "The preview and the export are the same program. A film plays live in the browser, with nothing to render first, and to export it the server opens that same page and captures it frame by frame. So what was approved is what comes out.",
      "People and AI agents work side by side on the same timeline: agents connect through an MCP server with 67 tools, and every open editor updates as they edit.",
    ],
    standing: "In active development",
    madeWith:
      "Written almost entirely in TypeScript, with React and PostgreSQL, and run with Docker on your own server.",
    pictures: [
      "The media library",
      "A review note pinned on a frame",
      "The video editor and its timeline",
    ],
  },
  "demido-studio": {
    period: "June 2026 to now",
    summary: "An open source AI harness that makes small models behave.",
    brief: "Makes small AI models behave",
    body: [
      "A small language model fits on an ordinary graphics card and keeps what you tell it at home, but left alone it gets a lot wrong. Demido is what it needs around it to be useful.",
      "Asked to say hello in French, the smallest model I tried looked up the weather in Paris. Forcing its reply into the right shape changed nothing. Offering “no tool” as one of the tools did: in a trial of 26 short requests it went from 20 right to all 26. Now that question comes first, before the model writes anything.",
      "Demido also walks plans one task at a time, checks and mends what the model writes, and puts rules in code where a small model would guess. On Linux its programs run in a sandbox, and what it changed in your files can be undone.",
      "It also works with Anthropic, Gemini, OpenRouter, Claude Code and OpenCode, with your own keys and a limit you set.",
    ],
    standing: "Pre-alpha, no release published yet",
    madeWith: "Written mostly in Rust, with TypeScript and React for the interface.",
    pictures: [
      "The home page",
      "The knowledge graph",
      "Two views side by side, and the skill system",
      "A code reviewing agent at work",
      "The market analysis window",
      "The model browser",
      "The agent editor",
      "A JSON file explored as a graph",
      "The details of a source",
    ],
  },
  lispizzicusi: {
    period: "August 2026 to now",
    summary: "The website of the folk group I play tamburello in.",
    brief: "The website of the folk group I play in",
    body: [
      "The site has one job: to have the group called for concerts in town squares. So it speaks to town councils first, and to weddings and serenades after them.",
      "The theme and its plugins were written for the group, not assembled in a page builder. The dashboard shows only what they use and begins with a guide of its own, so nobody needs a developer to change a photo.",
      "The source lives in a private repository because of licensing. The site itself is public.",
    ],
    standing: "Online",
    madeWith: "Written in PHP and SCSS for WordPress.",
    pictures: [
      "The home page",
      "The group’s logo",
    ],
  },
  agrisense: {
    period: "February 2026 to now",
    summary: "An agricultural IoT platform, under NDA until release.",
    brief: "A platform for devices in the field",
    body: [
      "A web platform for agricultural IoT devices: farmers monitor and manage their crops in real time, on connections that are often anything but reliable.",
      "I own the stack end to end, from the database and the API to the interface, with a strong bias towards clarity and stability in rural conditions.",
    ],
    standing: "Under NDA until release",
    madeWith: "Built with Next.js, React, Supabase and PostgreSQL.",
    pictures: [],
  },
  televault: {
    period: "March 2026 to now",
    summary: "Self hosted cloud storage on top of Telegram.",
    brief: "Your own cloud storage, on top of Telegram",
    body: [
      "Telegram keeps any file you send it, but it was never made for finding one again. TeleVault puts folders, search and a proper file explorer on top, while Telegram’s servers carry the bytes.",
      "It talks to MTProto directly, splits large files into chunks, does not store the same file twice and shows every transfer as it happens.",
    ],
    standing: "Version 1.5, still in active development",
    madeWith: "A React interface in TypeScript, on a Python back end with FastAPI and PostgreSQL.",
    pictures: [],
  },
  peakplay: {
    period: "February to April 2026",
    summary: "The top one hundred songs worldwide, refreshed every day.",
    brief: "The hundred most played songs, every day",
    body: [
      "What the planet is actually listening to, ranked from millions of streams and updated daily.",
      "The chart is fetched once a day and kept, so the page opens quickly and still has something to show when the connection does not. The first three take their colours from their own covers.",
    ],
    standing: "Finished",
    madeWith: "Written in TypeScript with React, on Vercel’s serverless functions.",
    pictures: [
      "The cover",
      "The logo",
    ],
  },
  "breakout-schematics": {
    period: "March to May 2026",
    summary: "A TradingView indicator for high probability breakout patterns.",
    brief: "A TradingView indicator for breakout patterns",
    body: [
      "It tracks a configurable consolidation session, locks reference levels at its close and then watches every candle for structured patterns with precise pip thresholds.",
      "Each pattern family runs as an independent state machine, which keeps the logic readable and the signals honest across timeframes and instruments.",
    ],
    standing: "Version 5.0",
    madeWith: "Written in Pine Script.",
    pictures: [],
  },
};
