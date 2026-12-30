/**
 * English: the words of the frame. What the corners, the scenes, the map, the player, the
 * opening, the sound control and the 404 say.
 */

export const INTERFACE = {
  languages: {
    /** What a screen reader calls the choice of language. */
    label: "Language",
  },

  frame: {
    skip: "Skip to the content",
    home: "Back to the first scene",
    primary: "Main",
    projects: "Projects",
    curriculum: "CV",
    contact: "Contact",
    scenes: "Scenes",
  },

  scene: {
    /** Under a scene that is longer than the frame, until someone does. */
    readOn: "Read on",
  },

  map: {
    open: "Map",
    close: "Close map",
    title: "Map",
    line: "Every scene is a real star. Pick one and fly there.",
    guest: "Find your star",
    /** Read out after the name of the scene the visitor is in. */
    here: "you are here",
  },

  tilt: {
    /** Only on a phone that asks before it shares its motion sensors. */
    offer: "Tilt to look around",
  },

  project: {
    website: "Visit the website",
    repository: "Read the source",
    previous: "Previous",
    next: "Next",
    all: "All projects",
    others: "Other projects",
    /** "Made for Alessandro Zago." */
    client: (name: string) => `Made for ${name}.`,
    enlarge: (what: string) => `${what}, enlarge`,
    /** On a picture that is being pointed at. */
    opens: "Enlarge",
  },

  origin: {
    projects: "Four of the projects",
    curriculum: "Download CV",
    contact: "Contact",
  },

  viewer: {
    label: "Pictures",
    close: "Close",
    back: "Previous",
    forward: "Next",
    previous: "Previous picture",
    next: "Next picture",
  },

  player: {
    play: "Play",
    pause: "Pause",
    replay: "Play again",
    seek: "Position in the video",
    /** Where it is and how long it is: "0:12 of 3:45". */
    time: (at: string, length: string) => `${at} of ${length}`,
    volume: "Volume of the video",
    mute: "Mute",
    unmute: "Unmute",
    captions: "Captions",
    fullscreen: "Full screen",
    leaveFullscreen: "Leave full screen",
    trouble: "The video did not load here.",
    /** The way out to YouTube, when it did not. */
    watch: "Watch on YouTube",
  },

  opening: {
    loading: "Loading",
    ready: "Ready",
    /** Offered only when the site has kept someone waiting far too long. */
    slow: "This is taking a while.",
    readInstead: "Read it as plain text",
  },

  /** The way in. The first of each pair is the large one, and what a click anywhere does. */
  enter: {
    withSound: "Enter with sound",
    /** For someone who turned the sound off last time. */
    silent: "Enter",
    insteadSilent: "Without sound",
    insteadWithSound: "With sound",
  },

  sound: {
    turnOn: "Turn on sound",
    turnOff: "Turn off sound",
    volume: "Volume",
    /** Read out for the slider: "64 percent". */
    level: (volume: number) => (volume === 0 ? "Silent" : `${volume} percent`),
    failed: "Sound is not available in this browser",
  },

  /**
   * The 404. The rest of the site is about light that took years to get here. This is the
   * one address it will never come from, which is what a black hole is for.
   */
  lost: {
    title: ["No light", "from here."],
    body: "This page does not exist, or it fell in. Everything else is still shining.",
    home: "Back to the first star",
    projects: "Projects",
    contact: "Contact",
    /** In the corner where every other page has the year of its light. */
    frame: "Light from",
    year: "never",
    /** What the hole answers to being poked, one line per click before the last. */
    answers: ["Something moved in there.", "Once more."],
  },

  /** The game behind the hole. */
  rovers: {
    title: "Trailblazing Rovers",
    tribute: "For Sojourner, Spirit and Opportunity, who went first.",
    label: "Trailblazing Rovers, a small endless runner across Mars. Space to jump.",
    close: "Close",
    distance: "Distance",
    best: "Best",
    start: "Press space or tap to drive",
    startNote: "Jump over the rocks. That is all there is to it.",
    over: "Signal lost",
    again: "Press space or tap to drive again",
  },
};
