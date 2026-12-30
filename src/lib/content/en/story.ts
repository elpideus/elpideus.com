/**
 * English: everything Stefan says about himself, his work and how to reach him. Written in
 * the first person and by hand; the projects have a file of their own.
 */

import { Chapter, StackFocus, Track } from "../journey";
import { KitGroup } from "../kit";
import { PassionKind } from "../passions";

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "nine", but "12": small numbers are words in a sentence. */
function inWords(count: number): string {
  return NUMBERS[count] ?? String(count);
}

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });

export const STORY = {
  profile: {
    role: "Full Stack Developer & Designer",
    location: "Ostuni, Puglia, Italy",
    locationNote: "The “White City” in southern Italy. Remote by default.",
    /** Beside the role on the first scene: where, and that it does not matter. */
    whereabouts: "Ostuni, Italy. Remote.",
    /** What readers of the plain text are told first. */
    lede: "Self taught full stack developer, designer and video maker.",
    /** The one sentence an employer reads. */
    pitch: "I build web products end to end: architecture, data, interface, motion.",
    intro: [
      "I build web products end to end: architecture, data, interface, motion. I started with PHP on a tablet in 2017 because a Telegram bot I relied on was abandoned, and I have not stopped since.",
      "Almost everything I know is self taught. The parts that are not, I learned by breaking something first.",
    ],
    principles: [
      {
        title: "Problems are the point",
        body: "I like dissecting a problem, splitting it into pieces small enough to hold, then closing them one by one. You do not grow without hardship, falling and getting back up. That idea is literally my name.",
      },
      {
        title: "I know that I do not know",
        body: "Socrates got there first. Meeting a technology I have never touched is the part I enjoy most, because that is where I grow.",
      },
      {
        title: "Finish or do not start",
        body: "I used to delete projects instead of leaving them half done. Learning to split big problems into small ones fixed that.",
      },
      {
        title: "I can try",
        body: "I never say “I cannot do it”. I say “let me think it through”. Adapting and learning fast is the skill I trust most.",
      },
      {
        title: "Details are the work",
        body: "“No one is going to notice” is not a reason. Form matters as much as content.",
      },
      {
        title: "Fun is optional, finishing is not",
        body: "Once I decide a problem is mine, it gets solved, however I feel about it that day.",
      },
      {
        title: "Open source is the ground floor",
        body: "Most great software stands on it. Most of my own work lives in the open too, including this site.",
      },
      {
        title: "I make my own tools",
        body: "Shaped around how I work and who I am, so that things behave the way I need them to.",
      },
    ],
    /** The same facts as the letter, one per line, for readers that are machines. */
    facts: [
      { label: "Based in", value: "Ostuni, Italy" },
      { label: "Languages", value: "Italian, English, Romanian" },
      { label: "Learning", value: "Mandarin Chinese" },
      { label: "Work mode", value: "Remote, distributed teams" },
    ],
    learning: {
      title: "Currently learning Chinese",
      body: "A long standing admiration for Chinese and Japanese culture: the warmth and wholesomeness of one, the deep respect of the other.",
    },
  },

  /** The About scene, written as the letter it is. The introduction stands after its first line. */
  letter: {
    /** Two numbers in it change once a year. */
    first: (age: number, coding: number) =>
      `I am Stefan. I am ${age}, and ${inWords(coding)} of those years went into writing code.`,
    principlesTitle: "How I think about it",
    closing: [
      "I live in Ostuni, the “White City” of southern Italy, and work remotely, with teams spread out wherever they happen to be.",
      "I speak Italian, English and Romanian, and I am learning Mandarin Chinese. It comes from a long standing admiration for Chinese and Japanese culture: the warmth and wholesomeness of one, the deep respect of the other.",
    ],
  },

  contact: {
    title: "Write to me",
    body: ["A role, freelance work or just a question: all of it is welcome."],
    availability: "Open to remote work and distributed teams.",
    responseTime: "Usually answers within a day or two.",
    /** The same promise in the first person, for the page itself. */
    promise: "I usually answer within a day\u00a0or\u00a0two.",
    copy: "Copy",
    copied: "Copied",
    form: {
      title: "Or write here",
      name: "Name",
      email: "Email",
      message: "Message",
      send: "Send message",
      sending: "Sending",
      sent: "Thank you. Your message is in my inbox, and it will get an answer.",
      /** The address follows, as a link. */
      failed: "That did not go through. What you wrote is still here: try again, or write to",
      missingName: "What should I call you?",
      missingEmail: "I need an address to answer to.",
      wrongEmail: "This address looks incomplete.",
      shortMessage: "A few more words, please: ten characters at least.",
    },
    elsewhere: "Elsewhere",
    curriculum: "Download CV",
    credits: "Credits",
  },

  /** The journal has no entries yet, and says so. */
  journal: {
    title: "Nothing to read yet",
    body: [
      "It will be notes on engineering, design and the craft behind the videos, on a small CMS of my own rather than someone else’s platform.",
    ],
    badge: "Not yet",
    line: "Nothing to read here yet.",
    /** The address follows, as a link. */
    invitation: "If you want to know when the first one is up, write to me and I will tell you:",
  },

  channel: {
    opened: "24 March 2021",
    body: [
      "I have been editing since 2019, from Windows Movie Maker and Bandicam to Sony Vegas, the Adobe suite and finally DaVinci Resolve, which still runs the pipeline today.",
      "The channel went quiet for a few years while school, code and life took priority. It came back in September 2024 with videos and, above all, live streams.",
    ],
    visit: "Visit the channel",
    toolsSentence: "Made with DaVinci Resolve, After Effects, Photoshop and OBS.",
    /**
     * The channel's numbers, as something a person would say. Both are rounded down first.
     * `views` is in millions once there are any, and then `millions` is true.
     */
    numbers: (subscribers: string, views: number, viewsText: string, millions: boolean) => {
      const watched = !millions
        ? `more than ${viewsText}`
        : views === 1
          ? "more than a million"
          : `more than ${viewsText} million`;
      return `The channel opened on 24 March 2021. Today it has more than ${subscribers} subscribers, and its videos have been watched ${watched} times.`;
    },
  },

  passions: {
    [PassionKind.Gaming]: {
      title: "Gaming",
      body: [
        "Genshin Impact above everything else. It is a far more deliberate piece of work than its reputation suggests, and I have a whole essay about why.",
        "Cyberpunk 2077 and Red Dead Redemption for the opposite reason: worlds that stay with you because they keep pointing back at real life.",
      ],
      notes: ["Genshin Impact", "Cyberpunk 2077", "Red Dead Redemption"],
    },
    [PassionKind.Music]: {
      title: "Music",
      body: [
        "I play tamburello for Li Spizzicusi, a folk group from Carovigno. Guitar lessons in middle school, piano taught to myself, and a permanent weakness for orchestral game soundtracks.",
        "Yu-Peng Chen and HoYo-Mix are the reason I take game music seriously. Evan Call is close behind.",
      ],
      notes: ["Tamburello", "Guitar", "Piano", "HoYo-Mix"],
    },
    [PassionKind.Editing]: {
      title: "Video editing",
      body: [
        "Telling a story or explaining a feeling with footage, music and sound is close to alchemy for me. It is also what shapes my interfaces most: rhythm, timing, restraint.",
      ],
      notes: ["DaVinci Resolve", "Motion", "Sound design"],
    },
    [PassionKind.Writing]: {
      title: "Writing",
      body: [
        "I am writing my first book, Spiriti dell’Oblio, a classic fantasy saga. Yes, a saga: the sequels are already planned.",
      ],
      notes: ["Spiriti dell’Oblio", "Fantasy", "Worldbuilding"],
    },
  },

  kit: {
    groups: {
      [KitGroup.Languages]: { group: "Languages", note: "Since 2017, the right one for the problem." },
      [KitGroup.Frameworks]: {
        group: "Frameworks and runtimes",
        note: "Where most of the daily work happens.",
      },
      [KitGroup.Data]: { group: "Data", note: "Relational by default, document when it earns it." },
      [KitGroup.Systems]: {
        group: "Systems and shipping",
        note: "Linux at home, everywhere from a VPS to the edge.",
      },
      [KitGroup.Design]: { group: "Design and video", note: "The other half of the craft." },
    },
    projects: "In my projects",
    projectsNote: "The small figure says how many of them a tool is in.",
    /** After the name of a tool, for whoever is listening: "Tailwind, in Greenlit, TeleVault and PeakPlay". */
    where: (projects: readonly string[]) => `, in ${list.format(projects)}`,
  },

  trajectory: {
    tracks: "Two tracks",
    track: { [Track.Engineering]: "Engineering", [Track.Craft]: "Video" },
    forum: "The questions are still there",
    /** After the year a chapter began, when it went on: "2021 to 2022". */
    until: (year: number) => `to ${year}`,
    focus: {
      [StackFocus.Backend]: "Back end",
      [StackFocus.BackendLeaning]: "Mostly back end",
      [StackFocus.Balanced]: "Full stack",
      [StackFocus.Agentic]: "Full stack, agentic",
      [StackFocus.Media]: "Media",
    },
    chapters: {
      [Chapter.Tablet]: {
        title: "PHP on a tablet",
        body: "The bot maker bot I used for Telegram was abandoned by its developer, so I wrote my own. I coded on a tablet and a phone because the family laptop belonged to my father.",
        tags: ["PHP", "Telegram Bot API"],
      },
      [Chapter.Python]: {
        title: "Python enters the picture",
        body: "A year of experiments: scripts, small automations, and a much better feel for how a language should fit a problem.",
        tags: ["Python"],
      },
      [Chapter.Laptop]: {
        title: "A laptop, C# and the first ugly websites",
        body: "The laptop became a gift and Unity became the goal, so I learned C#. On the side, small PHP and Python projects plus my first websites, which taught me HTML, CSS and a little JavaScript.",
        tags: ["C#", "Unity", "HTML", "CSS"],
      },
      [Chapter.Java]: {
        title: "Java, Spigot and public questions",
        body: "I learned Java to write my own Minecraft server plugins. My early, slightly embarrassing questions about the tooling are still on the SpigotMC forums. That is how learning looked before LLMs.",
        tags: ["Java", "Spigot"],
      },
      [Chapter.School]: {
        title: "School first, code in the gaps",
        body: "I slowed down to focus on mathematics at school. It did not go as planned, but Java kept improving in my free time, and I genuinely loved the language.",
        tags: ["Java"],
      },
      [Chapter.Web]: {
        title: "Turning towards the web",
        body: "JavaScript got serious. I revisited the first libraries I ever touched, Ajax and jQuery, poked at WordPress and Wix, and shipped my first WordPress plugins.",
        tags: ["JavaScript", "jQuery", "WordPress"],
      },
      [Chapter.React]: {
        title: "React, Next.js and the first client",
        body: "React clicked immediately, although I underestimated how far it goes. Back end and front end grew together, and Sartoria Il Baco from Castelfranco Veneto became my first paid freelance job. Mediocre by today’s standards, right for the time.",
        tags: ["React", "Next.js", "Freelance"],
      },
      [Chapter.Depth]: {
        title: "Depth: interface, motion, design",
        body: "Shadcn, Radix, TanStack Query, three.js, GSAP and a stack of design courses. The year the visual side caught up with the engineering side.",
        tags: ["three.js", "GSAP", "Radix", "Design"],
      },
      [Chapter.Agents]: {
        title: "Agentic engineering",
        body: "AI agents became part of the daily work. What makes something like Demido Studio possible is still the architecture and the problem solving learned in the years before.",
        tags: ["Agents", "Architecture", "TypeScript"],
      },
      [Chapter.MovieMaker]: {
        title: "Bandicam and Movie Maker",
        body: "The first laptop also meant the first videos, made in the shadow of the Italian creators I watched: Favij, Gabby16Bit, St3pny and others.",
        tags: ["Windows Movie Maker", "Bandicam"],
      },
      [Chapter.Thousand]: {
        title: "A thousand subscribers",
        body: "I closed the first channel at the end of 2019, opened a second one and passed a thousand subscribers before the end of 2020. PowerDirector, then Sony Vegas Pro for more than half a year.",
        tags: ["Sony Vegas Pro", "Editing"],
      },
      [Chapter.Channel]: {
        title: "The current channel opens",
        body: "Opened on 24 March 2021 and then left quiet: school, code, people, and a bit of burnout. I kept editing anyway, sometimes purely for fun.",
        tags: ["YouTube"],
      },
      [Chapter.Adobe]: {
        title: "The Adobe years",
        body: "Photoshop, Premiere Pro and After Effects, learned properly rather than by accident.",
        tags: ["Photoshop", "Premiere Pro", "After Effects"],
      },
      [Chapter.Live]: {
        title: "elpideus goes live",
        body: "Around September 2024 the new channel started publishing, and especially streaming.",
        tags: ["Streaming"],
      },
      [Chapter.Resolve]: {
        title: "DaVinci Resolve, and an audience",
        body: "Resolve replaced everything else and still runs the pipeline today. The channel passed 1.4K subscribers and a million views.",
        tags: ["DaVinci Resolve"],
      },
    },
  },
};
