/**
 * Italian: the words of the frame. What the corners, the scenes, the map, the player, the
 * opening, the sound control and the 404 say.
 *
 * Whoever is reading is "tu", and a button is an imperative ("Scarica", "Chiudi").
 */

export const INTERFACE = {
  languages: {
    /** What a screen reader calls the choice of language. */
    label: "Lingua",
  },

  frame: {
    skip: "Vai al contenuto",
    home: "Torna alla prima scena",
    primary: "Principale",
    projects: "Progetti",
    curriculum: "CV",
    contact: "Contatti",
    scenes: "Scene",
  },

  scene: {
    /** Under a scene that is longer than the frame, until someone does. */
    readOn: "Continua",
  },

  map: {
    open: "Mappa",
    close: "Chiudi mappa",
    title: "Mappa",
    line: "Ogni scena è una stella vera. Scegline una e vola fin là.",
    guest: "Trova la tua stella",
    /** Read out after the name of the scene the visitor is in. */
    here: "sei qui",
  },

  tilt: {
    /** Only on a phone that asks before it shares its motion sensors. */
    offer: "Inclina per esplorare",
  },

  project: {
    website: "Visita il sito",
    repository: "Leggi il codice",
    previous: "Precedente",
    next: "Successivo",
    all: "Tutti i progetti",
    others: "Altri progetti",
    /** "Realizzato per Alessandro Zago." */
    client: (name: string) => `Realizzato per ${name}.`,
    enlarge: (what: string) => `${what}, ingrandisci`,
    /** On a picture that is being pointed at. */
    opens: "Ingrandisci",
  },

  origin: {
    projects: "Quattro dei progetti",
    curriculum: "Scarica il CV",
    contact: "Contatti",
  },

  viewer: {
    label: "Immagini",
    close: "Chiudi",
    back: "Precedente",
    forward: "Successiva",
    previous: "Immagine precedente",
    next: "Immagine successiva",
  },

  player: {
    play: "Riproduci",
    pause: "Pausa",
    replay: "Rivedi",
    seek: "Posizione nel video",
    /** Where it is and how long it is: "0:12 di 3:45". */
    time: (at: string, length: string) => `${at} di ${length}`,
    volume: "Volume del video",
    mute: "Disattiva l’audio",
    unmute: "Attiva l’audio",
    captions: "Sottotitoli",
    fullscreen: "Schermo intero",
    leaveFullscreen: "Esci da schermo intero",
    trouble: "Qui il video non si è caricato.",
    /** The way out to YouTube, when it did not. */
    watch: "Guarda su YouTube",
  },

  opening: {
    loading: "Caricamento",
    ready: "Pronto",
    /** Offered only when the site has kept someone waiting far too long. */
    slow: "Ci sta mettendo un po’.",
    readInstead: "Leggi solo il testo",
  },

  /** The way in. The first of each pair is the large one, and what a click anywhere does. */
  enter: {
    withSound: "Entra con l’audio",
    /** For someone who turned the sound off last time. */
    silent: "Entra",
    insteadSilent: "Senza audio",
    insteadWithSound: "Con l’audio",
  },

  sound: {
    turnOn: "Attiva l’audio",
    turnOff: "Disattiva l’audio",
    volume: "Volume",
    /** Read out for the slider: "64 per cento". */
    level: (volume: number) => (volume === 0 ? "Muto" : `${volume} per cento`),
    failed: "L’audio non è disponibile in questo browser",
  },

  /**
   * The 404. The rest of the site is about light that took years to get here. This is the
   * one address it will never come from, which is what a black hole is for.
   */
  lost: {
    title: ["Niente luce", "da qui."],
    body: "Questa pagina non esiste, oppure ci è caduta dentro. Tutto il resto brilla ancora.",
    home: "Torna alla prima stella",
    projects: "Progetti",
    contact: "Contatti",
    /**
     * In the corner where every other page has the year of its light. The 31st of February
     * is when Italians say something will happen that never will.
     */
    frame: "Luce del",
    year: "31 febbraio",
    /** What the hole answers to being poked, one line per click before the last. */
    answers: ["Là dentro si è mosso qualcosa.", "Ancora una volta."],
  },

  /** The game behind the hole. */
  rovers: {
    title: "Trailblazing Rovers",
    tribute: "Per Sojourner, Spirit e Opportunity, che hanno aperto la strada.",
    label: "Trailblazing Rovers, una piccola corsa senza fine su Marte. Barra spaziatrice per saltare.",
    close: "Chiudi",
    distance: "Distanza",
    best: "Record",
    start: "Premi spazio o tocca per partire",
    startNote: "Salta i sassi. Tutto qui.",
    over: "Segnale perso",
    again: "Premi spazio o tocca per ripartire",
  },
};
