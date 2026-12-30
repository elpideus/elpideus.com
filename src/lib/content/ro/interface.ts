/**
 * Romanian: the words of the frame. What the corners, the scenes, the map, the player, the
 * opening, the sound control and the 404 say.
 *
 * Whoever is reading is "tu", and a button is an imperative ("Descarcă", "Închide").
 */

export const INTERFACE = {
  languages: {
    /** What a screen reader calls the choice of language. */
    label: "Limbă",
  },

  frame: {
    skip: "Sari la conținut",
    home: "Înapoi la prima scenă",
    primary: "Principal",
    projects: "Proiecte",
    curriculum: "CV",
    contact: "Contact",
    scenes: "Scene",
  },

  scene: {
    /** Under a scene that is longer than the frame, until someone does. */
    readOn: "Mai departe",
  },

  map: {
    open: "Hartă",
    close: "Închide harta",
    title: "Hartă",
    line: "Fiecare scenă e o stea adevărată. Alege una și zboară până acolo.",
    guest: "Găsește-ți steaua",
    /** Read out after the name of the scene the visitor is in. */
    here: "ești aici",
  },

  tilt: {
    /** Only on a phone that asks before it shares its motion sensors. */
    offer: "Înclină ca să explorezi",
  },

  project: {
    website: "Vizitează site-ul",
    repository: "Citește codul",
    previous: "Anterior",
    next: "Următor",
    all: "Toate proiectele",
    others: "Alte proiecte",
    /** "Făcut pentru Alessandro Zago." */
    client: (name: string) => `Făcut pentru ${name}.`,
    enlarge: (what: string) => `${what}, mărește`,
    /** On a picture that is being pointed at. */
    opens: "Mărește",
  },

  origin: {
    projects: "Patru dintre proiecte",
    curriculum: "Descarcă CV-ul",
    contact: "Contact",
  },

  viewer: {
    label: "Imagini",
    close: "Închide",
    back: "Înapoi",
    forward: "Înainte",
    previous: "Imaginea anterioară",
    next: "Imaginea următoare",
  },

  player: {
    play: "Redă",
    pause: "Pauză",
    replay: "Redă din nou",
    seek: "Poziția în videoclip",
    /** Where it is and how long it is: "0:12 din 3:45". */
    time: (at: string, length: string) => `${at} din ${length}`,
    volume: "Volumul videoclipului",
    mute: "Oprește sunetul",
    unmute: "Pornește sunetul",
    captions: "Subtitrări",
    fullscreen: "Ecran complet",
    leaveFullscreen: "Ieși din ecran complet",
    trouble: "Videoclipul nu s-a încărcat aici.",
    /** The way out to YouTube, when it did not. */
    watch: "Vezi pe YouTube",
  },

  opening: {
    loading: "Se încarcă",
    ready: "Gata",
    /** Offered only when the site has kept someone waiting far too long. */
    slow: "Durează cam mult.",
    readInstead: "Citește doar textul",
  },

  /** The way in. The first of each pair is the large one, and what a click anywhere does. */
  enter: {
    withSound: "Intră cu sunet",
    /** For someone who turned the sound off last time. */
    silent: "Intră",
    insteadSilent: "Fără sunet",
    insteadWithSound: "Cu sunet",
  },

  sound: {
    turnOn: "Pornește sunetul",
    turnOff: "Oprește sunetul",
    volume: "Volum",
    /** Read out for the slider: "64 la sută". */
    level: (volume: number) => (volume === 0 ? "Fără sunet" : `${volume} la sută`),
    failed: "Sunetul nu e disponibil în browserul acesta",
  },

  /**
   * The 404. The rest of the site is about light that took years to get here. This is the
   * one address it will never come from, which is what a black hole is for.
   */
  lost: {
    title: ["Nicio lumină", "de aici."],
    body: "Pagina asta nu există sau a căzut înăuntru. Tot restul încă strălucește.",
    home: "Înapoi la prima stea",
    projects: "Proiecte",
    contact: "Contact",
    /**
     * In the corner where every other page has the year of its light. A date that is on no
     * calendar, which is one way to say "never" in Romanian.
     */
    frame: "Lumină din",
    year: "31 februarie",
    /** What the hole answers to being poked, one line per click before the last. */
    answers: ["S-a mișcat ceva acolo.", "Încă o dată."],
  },

  /** The game behind the hole. */
  rovers: {
    title: "Trailblazing Rovers",
    tribute: "Pentru Sojourner, Spirit și Opportunity, care au deschis drumul.",
    label: "Trailblazing Rovers, o mică alergare fără sfârșit pe Marte. Tasta spațiu ca să sari.",
    close: "Închide",
    distance: "Distanță",
    best: "Record",
    start: "Apasă spațiu sau atinge ca să pornești",
    startNote: "Sari peste pietre. Asta e tot.",
    over: "Semnal pierdut",
    again: "Apasă spațiu sau atinge ca să pornești iar",
  },
};
