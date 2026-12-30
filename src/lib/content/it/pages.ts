/** Italian: what search engines, link previews and readers of the plain text are told. */

import { StarId } from "@/lib/graph/types";
import { Language, numbersIn } from "@/lib/i18n/language";

import type { Pages } from "../pages";
import { ProjectLinkKind } from "../projects";

import { theStar } from "./sky";

const number = numbersIn(Language.Italian);

export const PAGES: Pages = {
  site: "Portfolio di Stefan Narcis Cucoranu, sviluppatore full stack, designer e videomaker di Ostuni, in Puglia. Progetti, strumenti e storia, raccontati fra stelle vere.",

  sections: {
    [StarId.Sirius]: {
      description:
        "Sviluppatore full stack, designer e videomaker autodidatta di Ostuni, in Puglia, disponibile da remoto. Guarda i progetti, scarica il CV o scrivigli.",
      heading: "Stefan Narcis Cucoranu, sviluppatore full stack e designer",
      summary:
        "Stefan Narcis Cucoranu, in rete elpideus, è uno sviluppatore full stack, designer e videomaker autodidatta. Vive a Ostuni, in Puglia, e lavora da remoto con team distribuiti. Costruisce prodotti web da cima a fondo: architettura, dati, interfaccia e animazioni, soprattutto in TypeScript, React e Next.js.",
      line: "Chi parla, e da dove.",
    },
    [StarId.Vega]: {
      description:
        "Come lavora Stefan Narcis Cucoranu e cosa pensa del software: autodidatta dal 2017, prima il problema, fissato con i dettagli, open source di regola.",
      heading: "Chi è Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu sviluppa software dal 2017, quando scrisse su un tablet il suo primo bot di Telegram in PHP. Quasi tutto quello che c’è su questo sito l’ha imparato da solo, e questi sono i principi su cui poggia il suo lavoro.",
      line: "La persona dietro al codice, e come ragiona.",
    },
    [StarId.Polaris]: {
      description:
        "Come Stefan Narcis Cucoranu ha imparato a programmare: PHP nel 2017, Python, C#, Java, poi React e Next.js, con anni di montaggio video in parallelo.",
      heading: "Percorso, un anno alla volta",
      summary:
        "Anno per anno, come Stefan Narcis Cucoranu ha imparato a sviluppare software e a montare video: da un primo bot in PHP scritto su un tablet nel 2017 al lavoro di oggi con gli agenti AI, in TypeScript.",
      line: "Dieci anni passati a imparare, un anno alla volta.",
    },
    [StarId.Betelgeuse]: {
      description:
        "Otto progetti di uno sviluppatore full stack: Orither, Greenlit, Demido Studio, TeleVault, Agrisense, PeakPlay e altri, quasi tutti open source.",
      heading: "Progetti",
      summary:
        "Otto progetti: il telefono Android sul computer, una libreria multimediale con video editor per studi, un harness per modelli AI piccoli, una piattaforma IoT per l’agricoltura, uno spazio cloud costruito su Telegram, una classifica musicale quotidiana, il sito di un gruppo folk e un indicatore per TradingView.",
      line: "Lavori finiti, repository vivi e clienti.",
    },
    [StarId.Rigel]: {
      description: `Stefan Narcis Cucoranu fa montaggio video dal 2019, ora con DaVinci Resolve. Il canale elpideus ha superato ${number(1400)} iscritti e un milione di visualizzazioni.`,
      heading: "Studio",
      summary:
        "L’altra metà del mestiere: montaggio video dal 2019, passando per Windows Movie Maker, Sony Vegas e la suite Adobe fino a DaVinci Resolve, pubblicato sul canale YouTube elpideus.",
      line: "Video, montaggio e il canale elpideus.",
    },
    [StarId.Antares]: {
      description:
        "I linguaggi, i framework, i database e gli strumenti con cui Stefan Narcis Cucoranu lavora ogni giorno, e in quali dei suoi progetti si trovano.",
      heading: "Strumenti",
      summary:
        "Linguaggi, framework, database, sistemi e strumenti creativi con cui Stefan Narcis Cucoranu lavora ogni giorno, raggruppati per quello a cui servono davvero.",
      line: "Linguaggi, runtime, dati e deploy.",
    },
    [StarId.Aldebaran]: {
      description:
        "Cosa alimenta il lavoro: Genshin Impact e Cyberpunk 2077, il tamburello con il gruppo folk Li Spizzicusi, il montaggio video e una saga fantasy in corso.",
      heading: "Passioni",
      summary:
        "Videogiochi, musica, montaggio video e scrittura: gli interessi che danno forma al modo in cui Stefan Narcis Cucoranu disegna le interfacce e dà ritmo a un lavoro.",
      line: "Musica, videogiochi, scrittura e tutto quello che alimenta il resto.",
    },
    [StarId.Proxima]: {
      description:
        "Gli appunti di Stefan Narcis Cucoranu su sviluppo, design e video arriveranno qui, su un piccolo CMS tutto suo. Per ora non c’è ancora niente da leggere.",
      heading: "Diario",
      summary:
        "Il diario non è ancora acceso. Conterrà appunti sullo sviluppo, sul design e sul mestiere che c’è dietro ai video, pubblicati su un piccolo CMS fatto su misura.",
      line: "Uno spazio per scrivere che non si è ancora acceso.",
    },
    [StarId.Canopus]: {
      description:
        "Cerchi uno sviluppatore full stack da remoto? Stefan Narcis Cucoranu lavora con team distribuiti e di solito risponde in un giorno o due.",
      heading: "Contatta Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu è disponibile per posizioni da remoto, lavori freelance e collaborazioni, e di solito risponde in un giorno o due.",
      line: "Basta anche un ciao. I messaggi vengono letti e ricevono risposta.",
    },
  },

  projects: {
    orither:
      "Messaggi, chiamate, foto, file e schermo del telefono su un computer Linux o Windows. Un’alternativa open source a Phone Link e KDE Connect.",
    greenlit:
      "Libreria multimediale, revisione e montaggio video self-hosted per studi. Note sul fotogramma esatto, post programmati su quattro piattaforme, open source.",
    "demido-studio":
      "Un harness AI open source che rende utili i modelli linguistici piccoli: prima la scelta dello strumento, piani un passo alla volta e una sandbox su Linux.",
    lispizzicusi:
      "Tema e plugin WordPress scritti a mano per Li Spizzicusi, un gruppo folk pugliese, con una bacheca che mostra solo quello che usano.",
    agrisense:
      "Una piattaforma web per dispositivi IoT agricoli, con le colture seguite in tempo reale. Fatta da cima a fondo con Next.js, React, Supabase e PostgreSQL.",
    televault:
      "Spazio cloud self-hosted costruito su Telegram, con cartelle, ricerca e un vero gestore di file. Open source, in React, Python, FastAPI e PostgreSQL.",
    peakplay:
      "Le cento canzoni più ascoltate al mondo, in una classifica ricavata da milioni di stream e aggiornata ogni giorno. Open source, in TypeScript e React.",
    "breakout-schematics":
      "Un indicatore TradingView in Pine Script che trova pattern di breakout ad alta probabilità, con una macchina a stati indipendente per ogni famiglia.",
  },

  lost: {
    title: "Pagina non trovata",
    description: "A questo indirizzo non c’è nessuna pagina.",
  },

  yourStar: {
    title: "Di che anno sei?",
    description:
      "Trova la stella vera la cui luce è partita nel tuo anno di nascita e ti arriva stasera. Fa parte del portfolio di Stefan Narcis Cucoranu.",
    how: "La luce ci mette anni ad attraversare lo spazio fra le stelle. Per quasi ogni anno dal 1916 in poi c’è una stella vera alla distanza esatta che rende la luce di stasera vecchia quanto te.",
    cardLine: "C’è una stella che da allora ti manda la sua luce.",
    mention: "Trova la stella la cui luce è partita nel tuo anno di nascita",
    starTitle: (star, distance) => `${star}, a ${distance} da qui`,
    away: (distance) => `a ${distance} da qui`,
    // The constellation comes with its preposition: "dell’Aquila".
    starDescription: (star, constellation, distance) =>
      `${theStar(star)} è una stella vera nella costellazione ${constellation}, a ${distance}. Trova la luce partita nel tuo anno di nascita.`,
  },

  labels: {
    home: "Inizio",
    sections: "Sezioni",
    languages: "Questa pagina in altre lingue",
    name: "Nome",
    knownAs: "In rete",
    role: "Ruolo",
    age: "Età",
    coding: "Scrive codice da",
    years: (years) => (years === 1 ? "un anno" : `${years} anni`),
    location: "Dove",
    status: "Stato",
    period: "Periodo",
    client: "Cliente",
    stack: "Stack",
    tools: "Strumenti",
    channelOpened: (date) => `Canale aperto il ${date}.`,
    onYouTube: (name) => `${name} su YouTube`,
    reel: "Un videosaggio di elpideus sul perché Genshin Impact è un lavoro molto più ragionato di quanto faccia pensare la sua fama.",
    curriculum: (name) => `Scarica il curriculum di ${name} in PDF`,
    projectsBy: (name) => `I progetti di ${name}`,
    links: {
      [ProjectLinkKind.Repository]: "Repository",
      [ProjectLinkKind.Website]: "Sito",
    },
    crafts: [
      "Sviluppo web full stack",
      "Architettura frontend",
      "Progettazione di interfacce",
      "Montaggio video",
    ],
  },
};
