/** Romanian: the curriculum. Its shape, and why it is plain text, is in `types.ts`. */

import { PROFILE } from "@/lib/content/profile";
import { Language, numbersIn } from "@/lib/i18n/language";

import type { Curriculum } from "./types";

const number = numbersIn(Language.Romanian);

export const ROMANIAN_CV: Curriculum = {
  role: "Dezvoltator web full stack și designer",
  contact: [
    PROFILE.email,
    "github.com/elpideus",
    "linkedin.com/in/elpideus",
    "Ostuni, Italia · Disponibil la distanță",
  ],
  profile: {
    heading: "Profil",
    text: "Dezvoltator web full stack autodidact, cu experiență în startup-uri și în proiecte freelance, concentrat pe produse digitale rapide, curate și ușor de întreținut. Lucrez pe tot stackul, de la baza de date la interfață, cu o abordare minimalistă: fără dependențe de prisos, arhitecturi ușoare, cod care scalează fără să devină complicat. În prezent lucrez la distanță în echipa Agrisense, unde dezvolt platforma web IoT pentru dispozitive agricole, cu Next.js, React și Supabase. Contribui activ la proiecte open source și am lucrat pentru clienți privați din domenii tehnice diferite.",
  },

  experience: {
    heading: "Experiență",
    entries: [
      {
        title: "Agrisense",
        meta: "feb. 2026 - prezent · La distanță",
        subtitle: "Dezvoltator full stack",
        bullets: [
          "Dezvoltarea și mentenanța platformei web pentru dispozitive IoT agricole, folosită de fermieri pentru monitorizarea și gestionarea culturilor în timp real.",
          "Responsabilitate pentru întregul stack: arhitectura API-urilor cu Supabase (autentificare, PostgreSQL, realtime), frontend cu Next.js și React.",
          "Interfețe gândite pentru mediul rural: claritatea datelor, accesibilitate și stabilitate cu conectivitate limitată.",
          "Bune practici de securitate, performanță și scalabilitate, într-o echipă agile.",
        ],
      },
      {
        title: "Breakout Schematics: indicator TradingView",
        meta: "mar. 2026 - mai 2026 · La distanță · Client privat",
        subtitle: "Dezvoltator Pine Script · lucrare la comandă",
        bullets: [
          "Dezvoltarea la comandă a unui indicator TradingView avansat, care detectează automat tipare de breakout cu probabilitate mare (SSA, S1, MUT) printr-o arhitectură de mașini de stări independente.",
          "Urmărirea unei sesiuni de consolidare configurabile, fixarea nivelurilor de referință la închidere și verificarea fiecărei lumânări după tipare structurate, cu praguri precise în pips.",
          "Semnale afișate prin etichete și marcaje triunghiulare, cu suport pentru alertele native; compatibil cu orice interval de timp și orice instrument (forex, indici, materii prime).",
        ],
      },
      {
        title: "Social Media Manager",
        meta: "2021 - 2022 · Ostuni, Italia",
        subtitle: "Companie locală · administrarea canalelor și producție de conținut",
        bullets: [
          "Regia și producția întregului conținut vizual: video, fotografie și grafică promoțională.",
          "Calendar editorial și strategie de publicare definite pentru acoperire și interacțiune cât mai mari.",
        ],
      },
      {
        title: "Freelance · Sartoria Il Baco",
        meta: "Sfârșitul lui 2024 · Castelfranco Veneto, Italia",
        subtitle: "Web designer și dezvoltator",
        bullets: [
          "Designul și dezvoltarea unui site ilustrat, pe o singură pagină, cu React și CSS scris de la zero; prototipul interfeței în Figma.",
        ],
      },
    ],
  },

  projects: {
    heading: "Proiecte selectate",
    entries: [
      {
        title: "Orither",
        meta: "2026 · github.com/elpideus/orither",
        subtitle: "Telefonul Android pe un calculator cu Linux sau Windows",
        bullets: [
          "Alternativă open source la Phone Link și KDE Connect: mesajele, apelurile, notificările, aplicațiile, fișierele și ecranul telefonului pe calculator, fără cont și fără urmărire.",
          "Aplicație desktop în Rust și TypeScript cu Tauri și React, aplicație Android în Kotlin cu Jetpack Compose, actualizări semnate pentru amândouă.",
        ],
      },
      {
        title: "Greenlit",
        meta: "2026 · github.com/elpideus/greenlit",
        subtitle: "Bibliotecă media, sală de review și editor video self-hosted",
        bullets: [
          "Observații de review prinse exact pe cadru și lucrări aprobate, programate pe patru platforme sociale dintr-un singur loc.",
          "Editor video cu redare pe loc în browser, folosit împreună de oameni și agenți AI. TypeScript, React și PostgreSQL.",
        ],
      },
      {
        title: "Demido Studio",
        meta: "2026 · github.com/elpideus/demido-studio",
        subtitle: "Harness agentic pentru LLM-uri și spațiu de lucru polivalent",
        bullets: [
          "Harness pentru modele lingvistice mari, construit ca spațiu de lucru general: scrie și verifică cod, gestionează emailul și calendarul, analizează piețe și întreține un graf de cunoștințe cu fiecare sursă pe care o atinge.",
          "Arhitectură de sub-agenți cu skill-uri și permisiuni proprii, plus un explorator de date structurate ca graf.",
        ],
      },
      {
        title: "TeleVault",
        meta: "2026 · github.com/elpideus/TeleVault",
        subtitle: "Stocare în cloud self-hosted pe infrastructura Telegram",
        bullets: [
          "Aplicație open source care transformă Telegram într-un seif personal în cloud: încărcarea, descărcarea și organizarea fișierelor, cu serverele Telegram ca spațiu gratuit.",
          "Integrare directă cu API-urile Telegram (MTProto), fișiere mari împărțite în bucăți și interfață web de navigare.",
        ],
      },
      {
        title: "PeakPlay",
        meta: "2026 · github.com/elpideus/peakplay",
        subtitle: "Cele mai ascultate o sută de melodii din lume, zilnic",
        bullets: [
          "Clasament mondial de melodii actualizat zilnic, alcătuit din milioane de redări.",
          "Proiect open source realizat cu atenție la performanță și la simplitatea arhitecturii.",
        ],
      },
      {
        title: "LiSpizzicusi.it",
        meta: "2026 · lispizzicusi.it",
        subtitle: "Temă și plugin WordPress la comandă",
        bullets: [
          "Temă și plugin însoțitor scrise pentru un grup folk, cu nevoile editoriale rezolvate în cod, nu printr-un page builder.",
        ],
      },
    ],
  },

  skills: {
    heading: "Competențe tehnice",
    rows: [
      { label: "Limbaje", items: ["TypeScript", "JavaScript", "Java", "Kotlin", "Python", "Rust", "PHP", "Bash"] },
      { label: "Frontend", items: ["React", "Next.js", "Tailwind", "HTML5", "SCSS / CSS", "three.js"] },
      { label: "Backend", items: ["Node.js", "Bun", "Express", "API-uri REST", "discord.js"] },
      { label: "Date", items: ["PostgreSQL", "MySQL", "SQLite", "MongoDB", "Prisma", "Supabase"] },
      { label: "Sisteme", items: ["Linux", "Nginx", "Vercel", "Git", "GitHub"] },
      { label: "Design și video", items: ["Figma", "Photoshop", "Illustrator", "DaVinci Resolve", "After Effects", "Premiere Pro"] },
    ],
  },

  education: {
    heading: "Educație",
    entries: [
      {
        title: "Diplomă de liceu, profil științific",
        meta: "2019 - 2022",
        subtitle: "Liceo „L. Pepe - A. Calamo”, Ostuni · studii științifice și informatică",
        bullets: [],
      },
      {
        title: "Institut tehnic",
        meta: "2017 - 2019",
        subtitle: "Pantanelli-Monnet, Ostuni · discipline informatice, profil tehnic și comercial",
        bullets: [],
      },
    ],
  },

  other: {
    heading: "Altele",
    lines: [
      "Contribuții active la proiecte open source.",
      "Italiană, engleză și română, fluent. Chineză mandarină, în curs de învățare.",
      "Orientare spre lucrul la distanță și echipele distribuite.",
      `Creație de conținut: canal de YouTube cu peste ${number(1400)} de abonați și peste un milion de vizualizări.`,
    ],
  },

  generated: (date) => `Generat pe ${date}`,
  document: "Curriculum vitae",
};
