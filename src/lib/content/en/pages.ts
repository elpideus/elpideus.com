/** English: what search engines, link previews and readers of the plain text are told. */

import { StarId } from "@/lib/graph/types";

import type { Pages } from "../pages";
import { ProjectLinkKind } from "../projects";

export const PAGES: Pages = {
  site: "Portfolio of Stefan Narcis Cucoranu, full stack developer, designer and video maker from Ostuni, Italy. Projects, tools and story, told between real stars.",

  sections: {
    [StarId.Sirius]: {
      description:
        "Self taught full stack developer, designer and video maker from Ostuni, Italy, open to remote work. See the projects, download the CV or write to him.",
      heading: "Stefan Narcis Cucoranu, Full Stack Developer & Designer",
      summary:
        "Stefan Narcis Cucoranu, known online as elpideus, is a self taught full stack developer, designer and video maker based in Ostuni, Puglia, Italy, working remotely with distributed teams. He builds web products end to end: architecture, data, interface and motion, mostly in TypeScript, React and Next.js.",
      line: "Who is speaking, and from where.",
    },
    [StarId.Vega]: {
      description:
        "How Stefan Narcis Cucoranu works and what he believes about software: self taught since 2017, problem first, obsessed with detail, open source by default.",
      heading: "About Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu has been building software since 2017, when he wrote his first PHP Telegram bot on a tablet. Almost everything on this site is self taught, and these are the principles the work is built on.",
      line: "The person behind the code, and how he thinks.",
    },
    [StarId.Polaris]: {
      description:
        "How Stefan Narcis Cucoranu learned to code: PHP in 2017, Python, C#, Java, then React and Next.js, with years of video editing alongside.",
      heading: "Trajectory, one year at a time",
      summary:
        "A year by year record of how Stefan Narcis Cucoranu learned to build software and to edit video, from a first PHP bot written on a tablet in 2017 to agentic engineering in TypeScript today.",
      line: "Ten years of learning, one year at a time.",
    },
    [StarId.Betelgeuse]: {
      description:
        "Eight projects by a full stack developer: Orither, Greenlit, Demido Studio, TeleVault, Agrisense, PeakPlay and more, most of them open source.",
      heading: "Projects",
      summary:
        "Eight projects: an Android phone on your computer, a media library and video editor for studios, an AI harness for small models, an agricultural IoT platform, cloud storage on top of Telegram, a daily music chart, a site for a folk group and a TradingView indicator.",
      line: "Shipped work, live repositories and clients.",
    },
    [StarId.Rigel]: {
      description:
        "Stefan Narcis Cucoranu has edited video since 2019, now in DaVinci Resolve. The elpideus channel passed 1.4K subscribers and a million views.",
      heading: "Studio",
      summary:
        "The other half of the craft: editing since 2019, through Windows Movie Maker, Sony Vegas and the Adobe suite, and now DaVinci Resolve, published on the elpideus YouTube channel.",
      line: "Video, editing and the elpideus channel.",
    },
    [StarId.Antares]: {
      description:
        "The languages, frameworks, databases and tools Stefan Narcis Cucoranu works with every day, and which of his projects each of them is in.",
      heading: "Toolkit",
      summary:
        "Languages, frameworks, databases, systems and creative tools that Stefan Narcis Cucoranu works with day to day, grouped by what they are actually for.",
      line: "Languages, runtimes, data and shipping.",
    },
    [StarId.Aldebaran]: {
      description:
        "What fuels the work: Genshin Impact and Cyberpunk 2077, tamburello with the folk group Li Spizzicusi, video editing, and a fantasy saga in progress.",
      heading: "Passions",
      summary:
        "Gaming, music, video editing and writing: the interests that shape how Stefan Narcis Cucoranu designs interfaces and paces a piece of work.",
      line: "Music, games, writing and the things that fuel the rest.",
    },
    [StarId.Proxima]: {
      description:
        "Notes on engineering, design and video craft by Stefan Narcis Cucoranu are coming, on a small CMS of his own. Nothing to read here yet.",
      heading: "Journal",
      summary:
        "The journal is not lit yet. It will hold notes on engineering, design and the craft behind the videos, published on a small custom CMS.",
      line: "A writing space that has not been lit yet.",
    },
    [StarId.Canopus]: {
      description:
        "Hire or ask Stefan Narcis Cucoranu: open to remote work and distributed teams, and usually answers within a day or two. Email, GitHub and LinkedIn.",
      heading: "Contact Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu is open to remote roles, freelance work and collaborations, and usually answers within a day or two.",
      line: "Say hello. Messages are read and answered.",
    },
  },

  projects: {
    orither:
      "Your phone’s messages, calls, photos, files and screen on a Linux or Windows computer. An open source alternative to Phone Link and KDE Connect.",
    greenlit:
      "A self hosted media library, review room and video editor for studios. Notes on the exact frame, posts scheduled to four platforms, open source.",
    "demido-studio":
      "An open source AI harness that makes small language models useful: tool choice first, plans one task at a time, and a sandbox on Linux.",
    lispizzicusi:
      "A WordPress theme and plugins written by hand for Li Spizzicusi, a folk group from Puglia, with a dashboard that shows only what they use.",
    agrisense:
      "A web platform for agricultural IoT devices, with crops monitored in real time. Built end to end with Next.js, React, Supabase and PostgreSQL.",
    televault:
      "Self hosted cloud storage on top of Telegram, with folders, search and a real file explorer. Open source, in React, Python, FastAPI and PostgreSQL.",
    peakplay:
      "The hundred most played songs in the world, ranked from millions of streams and refreshed every day. Open source, in TypeScript and React.",
    "breakout-schematics":
      "A TradingView indicator in Pine Script that finds high probability breakout patterns, with an independent state machine for each family of them.",
  },

  lost: {
    title: "Page not found",
    description: "There is no page at this address.",
  },

  yourStar: {
    title: "When were you born?",
    description:
      "Find the real star whose light set off the year you were born and is reaching you tonight. Part of the portfolio of Stefan Narcis Cucoranu.",
    how: "Light takes years to cross the space between stars. For almost any year since 1916 there is a real star at exactly the distance that makes tonight’s light as old as you are.",
    cardLine: "One star has been sending you its light ever since.",
    mention: "Find the star whose light left the year you were born",
    starTitle: (star, distance) => `${star}, ${distance} away`,
    away: (distance) => `${distance} away`,
    starDescription: (star, constellation, distance) =>
      `${star} is a real star in ${constellation}, ${distance} away. Find the one whose light left the year you were born.`,
  },

  labels: {
    home: "Home",
    sections: "Sections",
    languages: "This page in other languages",
    name: "Name",
    knownAs: "Known as",
    role: "Role",
    age: "Age",
    coding: "Writing code for",
    years: (years) => `${years} years`,
    location: "Location",
    status: "Status",
    period: "Period",
    client: "Client",
    stack: "Stack",
    tools: "Tools",
    channelOpened: (date) => `Channel opened on ${date}.`,
    onYouTube: (name) => `${name} on YouTube`,
    reel: "A video essay by elpideus on why Genshin Impact is a far more deliberate piece of work than its reputation suggests.",
    curriculum: (name) => `Download the curriculum of ${name} as a PDF`,
    projectsBy: (name) => `Projects by ${name}`,
    links: {
      [ProjectLinkKind.Repository]: "Repository",
      [ProjectLinkKind.Website]: "Website",
    },
    crafts: [
      "Full stack web development",
      "Front end architecture",
      "User interface design",
      "Video editing",
    ],
  },
};
