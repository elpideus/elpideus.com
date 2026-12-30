/** Italian: the curriculum. Its shape, and why it is plain text, is in `types.ts`. */

import { PROFILE } from "@/lib/content/profile";
import { Language, numbersIn } from "@/lib/i18n/language";

import type { Curriculum } from "./types";

const number = numbersIn(Language.Italian);

export const ITALIAN_CV: Curriculum = {
  role: "Sviluppatore web full stack e designer",
  contact: [
    PROFILE.email,
    "github.com/elpideus",
    "linkedin.com/in/elpideus",
    "Ostuni, Italia · Disponibile da remoto",
  ],
  profile: {
    heading: "Profilo",
    text: "Sviluppatore web full stack autodidatta, con esperienza in ambienti startup e nel lavoro freelance, concentrato su prodotti digitali veloci, puliti e facili da mantenere. Lavoro su tutto lo stack, dal database all’interfaccia, con un approccio minimalista: niente dipendenze superflue, architetture leggere, codice che scala senza diventare complesso. Attualmente lavoro da remoto in Agrisense, dove sviluppo la piattaforma web IoT per dispositivi agricoli con Next.js, React e Supabase. Contribuisco attivamente a progetti open source e ho lavorato per clienti privati in ambiti tecnici diversi.",
  },

  experience: {
    heading: "Esperienza",
    entries: [
      {
        title: "Agrisense",
        meta: "Feb 2026 - oggi · Da remoto",
        subtitle: "Sviluppatore full stack",
        bullets: [
          "Sviluppo e manutenzione della piattaforma web per dispositivi IoT agricoli, usata dagli agricoltori per il monitoraggio e la gestione delle colture in tempo reale.",
          "Responsabilità dell’intero stack: architettura delle API con Supabase (autenticazione, PostgreSQL, realtime), frontend con Next.js e React.",
          "Interfacce progettate per il contesto rurale: chiarezza dei dati, accessibilità e stabilità con connettività limitata.",
          "Buone pratiche di sicurezza, prestazioni e scalabilità all’interno di un team agile.",
        ],
      },
      {
        title: "Breakout Schematics: indicatore per TradingView",
        meta: "Mar 2026 - Mag 2026 · Da remoto · Cliente privato",
        subtitle: "Sviluppatore Pine Script · lavoro su commissione",
        bullets: [
          "Sviluppo su commissione di un indicatore avanzato per TradingView che rileva automaticamente pattern di breakout ad alta probabilità (SSA, S1, MUT) attraverso un’architettura di macchine a stati indipendenti.",
          "Tracciamento di una sessione di consolidamento configurabile, livelli di riferimento fissati alla chiusura e analisi di ogni candela in cerca di pattern strutturati, con soglie precise in pip.",
          "Visualizzazione dei segnali con etichette, marcatori triangolari e supporto nativo agli alert; compatibile con ogni timeframe e strumento (forex, indici, materie prime).",
        ],
      },
      {
        title: "Social media manager",
        meta: "2021 - 2022 · Ostuni, Italia",
        subtitle: "Azienda locale · gestione dei canali e produzione di contenuti",
        bullets: [
          "Direzione e produzione di tutti i contenuti visivi: video, fotografia e grafica promozionale.",
          "Definizione del calendario editoriale e della strategia di pubblicazione per aumentare al massimo copertura e interazioni.",
        ],
      },
      {
        title: "Freelance · Sartoria Il Baco",
        meta: "Fine 2024 · Castelfranco Veneto, Italia",
        subtitle: "Web designer e sviluppatore",
        bullets: [
          "Progettazione e sviluppo di un sito illustrato a pagina singola in React e CSS su misura; prototipazione dell’interfaccia in Figma.",
        ],
      },
    ],
  },

  projects: {
    heading: "Progetti selezionati",
    entries: [
      {
        title: "Orither",
        meta: "2026 · github.com/elpideus/orither",
        subtitle: "Il telefono Android su un computer Linux o Windows",
        bullets: [
          "Alternativa open source a Phone Link e KDE Connect: messaggi, chiamate, notifiche, app, file e schermo del telefono sul computer, senza account e senza tracciamento.",
          "Applicazione desktop in Rust e TypeScript con Tauri e React, applicazione Android in Kotlin con Jetpack Compose, aggiornamenti firmati per entrambe.",
        ],
      },
      {
        title: "Greenlit",
        meta: "2026 · github.com/elpideus/greenlit",
        subtitle: "Libreria multimediale, sala di revisione e video editor self-hosted",
        bullets: [
          "Note di revisione fissate sul fotogramma esatto, e lavori approvati programmati su quattro piattaforme social da un unico posto.",
          "Video editor con riproduzione dal vivo nel browser, condiviso da persone e agenti AI. TypeScript, React e PostgreSQL.",
        ],
      },
      {
        title: "Demido Studio",
        meta: "2026 · github.com/elpideus/demido-studio",
        subtitle: "Harness agentico per LLM e ambiente di lavoro multiuso",
        bullets: [
          "Harness per grandi modelli linguistici, costruito come ambiente di lavoro generale: scrive e revisiona codice, gestisce email e calendario, analizza i mercati e mantiene un grafo della conoscenza di ogni fonte che tocca.",
          "Architettura a sotto-agenti, con skill e permessi per ogni agente, e un esploratore a grafo per i dati strutturati.",
        ],
      },
      {
        title: "TeleVault",
        meta: "2026 · github.com/elpideus/TeleVault",
        subtitle: "Spazio cloud self-hosted sull’infrastruttura di Telegram",
        bullets: [
          "Applicazione open source che trasforma Telegram in un archivio cloud personale: caricamento, download e organizzazione dei file, con i server di Telegram come spazio gratuito.",
          "Integrazione diretta delle API di Telegram (MTProto), file grandi suddivisi in blocchi e contenuti da sfogliare via web.",
        ],
      },
      {
        title: "PeakPlay",
        meta: "2026 · github.com/elpideus/peakplay",
        subtitle: "Le cento canzoni più ascoltate al mondo, ogni giorno",
        bullets: [
          "Classifica mondiale delle canzoni aggiornata ogni giorno, ricavata da milioni di stream.",
          "Progetto open source realizzato con attenzione alle prestazioni e alla semplicità dell’architettura.",
        ],
      },
      {
        title: "LiSpizzicusi.it",
        meta: "2026 · lispizzicusi.it",
        subtitle: "Tema e plugin WordPress su misura",
        bullets: [
          "Tema e plugin di accompagnamento scritti per un gruppo folk, con le esigenze editoriali risolte nel codice, non con un page builder.",
        ],
      },
    ],
  },

  skills: {
    heading: "Competenze tecniche",
    rows: [
      { label: "Linguaggi", items: ["TypeScript", "JavaScript", "Java", "Kotlin", "Python", "Rust", "PHP", "Bash"] },
      { label: "Frontend", items: ["React", "Next.js", "Tailwind", "HTML5", "SCSS / CSS", "three.js"] },
      { label: "Backend", items: ["Node.js", "Bun", "Express", "API REST", "discord.js"] },
      { label: "Dati", items: ["PostgreSQL", "MySQL", "SQLite", "MongoDB", "Prisma", "Supabase"] },
      { label: "Sistemi", items: ["Linux", "Nginx", "Vercel", "Git", "GitHub"] },
      { label: "Design e video", items: ["Figma", "Photoshop", "Illustrator", "DaVinci Resolve", "After Effects", "Premiere Pro"] },
    ],
  },

  education: {
    heading: "Istruzione",
    entries: [
      {
        title: "Diploma di liceo scientifico",
        meta: "2019 - 2022",
        subtitle: "Liceo “L. Pepe - A. Calamo”, Ostuni · studi scientifici e informatica",
        bullets: [],
      },
      {
        title: "Istituto tecnico",
        meta: "2017 - 2019",
        subtitle: "Pantanelli-Monnet, Ostuni · discipline informatiche in ambito tecnico e commerciale",
        bullets: [],
      },
    ],
  },

  other: {
    heading: "Altro",
    lines: [
      "Contributi attivi a progetti open source.",
      "Italiano, inglese e romeno fluenti. Cinese mandarino in corso di studio.",
      "Orientamento al lavoro da remoto e ai team distribuiti.",
      `Creazione di contenuti: canale YouTube con più di ${number(1400)} iscritti e oltre un milione di visualizzazioni.`,
    ],
  },

  generated: (date) => `Generato il ${date}`,
  document: "Curriculum vitae",
};
