/**
 * Romanian: what each project is for, how it works and what its pictures show.
 *
 * The decisions told here come from the projects themselves (see `.agents/content.md`):
 * if one of them changes there, change it here, and in the other languages.
 */

import type { ProjectSlug, ProjectWords } from "../projects";

export const PROJECTS: Readonly<Record<ProjectSlug, ProjectWords>> = {
  orither: {
    period: "Din noiembrie 2026 până azi",
    summary: "Telefonul tău Android, pe calculatorul tău cu Linux sau Windows.",
    brief: "Telefonul tău Android, pe calculator",
    body: [
      "Telefonul vibrează cât ești la calculator. Orither există ca să-l poți lăsa acolo unde e.",
      "Conectezi telefonul o singură dată, iar mesajele, apelurile, notificările, pozele, fișierele și ecranul lui sunt la un clic distanță, acasă sau din celălalt capăt al lumii. Aplicațiile lui se deschid în ferestre proprii, ca și cum ar fi instalate pe calculator. Merge și invers: telefonul devine trackpadul calculatorului, tastatura, al doilea ecran, boxa, microfonul și camera web.",
      "Acolo unde o presupunere ar putea face rău, mai bine refuză. Când două conversații din telefon au același nume, nu trimite nimic și îți spune, pentru că un mesaj ajuns la cine nu trebuie nu mai poate fi luat înapoi. Iar când calculatorul nu mai ascultă, microfonul și camera telefonului se opresc în câteva secunde, ca să nu meargă niciodată pentru nimeni.",
      "E o alternativă open source la Phone Link și KDE Connect, fără cont, fără reclame și fără urmărire. Fiecare actualizare e semnată, iar site-ul e în zece limbi, cu un film de un minut.",
    ],
    standing: "Disponibil, versiunea 1.0",
    madeWith:
      "Partea de desktop e scrisă în Rust și TypeScript, cu Tauri și React, iar aplicația Android în Kotlin, cu Jetpack Compose.",
    pictures: [
      "Pagina principală din Orither: căutarea, aplicațiile telefonului, notificările și conversațiile",
      "Pozele din telefon, pe calculator",
      "Configurarea unui telefon: ce pornește Orither, și nimic altceva",
    ],
  },
  greenlit: {
    period: "Din noiembrie 2026 până azi",
    summary: "Bibliotecă media, sală de review și editor video pentru studiouri, pe propriul server.",
    brief: "Bibliotecă media, review și editor video",
    body: [
      "Filmările stau într-o aplicație, observațiile vin pe chat, montajul e în altă parte, iar postările pleacă din alte patru aplicații. Greenlit le adună pe toate într-un singur loc, pe serverul tău.",
      "Cine face review își prinde observațiile exact pe cadrul cu pricina și dă undă verde montajului. Ce e aprobat se programează pe Instagram, Facebook, TikTok și YouTube, tot de acolo.",
      "Previzualizarea și exportul sunt același program. Un film rulează pe loc în browser, fără nimic de randat înainte, iar ca să-l exporte, serverul deschide chiar pagina aceea și o captează cadru cu cadru. Așa că ce s-a aprobat e exact ce iese.",
      "Oameni și agenți AI lucrează cot la cot pe același timeline: agenții se conectează printr-un server MCP cu 67 de instrumente, iar fiecare editor deschis se actualizează în timp ce ei lucrează.",
    ],
    standing: "În plină dezvoltare",
    madeWith:
      "Scris aproape în întregime în TypeScript, cu React și PostgreSQL, și rulat cu Docker pe serverul tău.",
    pictures: [
      "Biblioteca media",
      "O observație prinsă pe un cadru",
      "Editorul video și timeline-ul lui",
    ],
  },
  "demido-studio": {
    period: "Din iunie 2026 până azi",
    summary: "Un harness AI open source care cumințește modelele mici.",
    brief: "Cumințește modelele AI mici",
    body: [
      "Un model lingvistic mic încape pe o placă video obișnuită și ține acasă ce îi spui, dar lăsat de capul lui greșește o grămadă. Demido e ce îi trebuie în jur ca să fie de folos.",
      "Rugat să salute în franceză, cel mai mic model pe care l-am încercat a căutat cum e vremea la Paris. Degeaba i-am forțat răspunsul în forma corectă. Altceva a ajutat: să-i pun printre instrumente și „niciun instrument”. Într-o probă cu 26 de cereri scurte a trecut de la 20 rezolvate corect la toate cele 26. Acum întrebarea asta vine prima, înainte ca modelul să scrie ceva.",
      "Demido mai și duce planurile la capăt sarcină cu sarcină, verifică și repară ce scrie modelul și pune regulile în cod acolo unde un model mic ar ghici. Pe Linux, programele lui rulează într-un sandbox, iar ce a schimbat în fișierele tale se poate anula.",
      "Merge și cu Anthropic, Gemini, OpenRouter, Claude Code și OpenCode, cu cheile tale și cu o limită pe care o pui tu.",
    ],
    standing: "Pre-alpha, încă nicio versiune publicată",
    madeWith: "Scris mai ales în Rust, cu TypeScript și React pentru interfață.",
    pictures: [
      "Pagina principală",
      "Graful de cunoștințe",
      "Două ferestre una lângă alta și sistemul de skill-uri",
      "Un agent care verifică cod, la lucru",
      "Fereastra de analiză a piețelor",
      "Lista modelelor",
      "Editorul de agenți",
      "Un fișier JSON explorat ca graf",
      "Detaliile unei surse",
    ],
  },
  lispizzicusi: {
    period: "Din august 2026 până azi",
    summary: "Site-ul grupului folk în care cânt la tamburello.",
    brief: "Site-ul grupului folk în care cânt",
    body: [
      "Site-ul are o singură treabă: să facă lumea să cheme grupul la concerte în piața orașului. Așa că vorbește întâi cu primăriile, și abia apoi cu cine vrea muzică la nuntă sau o serenadă.",
      "Tema și plugin-urile ei au fost scrise pentru grup, nu asamblate într-un page builder. Panoul de administrare arată doar ce folosesc ei și începe cu un ghid făcut pentru ei, așa că nimeni n-are nevoie de un programator ca să schimbe o poză.",
      "Codul stă într-un repository privat, din motive de licență. Site-ul în sine e public.",
    ],
    standing: "Online",
    madeWith: "Scris în PHP și SCSS pentru WordPress.",
    pictures: [
      "Pagina principală",
      "Logoul grupului",
    ],
  },
  agrisense: {
    period: "Din februarie 2026 până azi",
    summary: "O platformă IoT pentru agricultură, sub NDA până la lansare.",
    brief: "O platformă pentru dispozitive din câmp",
    body: [
      "O platformă web pentru dispozitive IoT agricole: fermierii își urmăresc și își gestionează culturile în timp real, pe conexiuni care de multe ori numai de încredere nu sunt.",
      "De tot stackul mă ocup eu, de la baza de date și API până la interfață, și pun înainte de toate claritatea și stabilitatea în mediul rural.",
    ],
    standing: "Sub NDA până la lansare",
    madeWith: "Construită cu Next.js, React, Supabase și PostgreSQL.",
    pictures: [],
  },
  televault: {
    period: "Din martie 2026 până azi",
    summary: "Stocare în cloud self-hosted, construită peste Telegram.",
    brief: "Cloudul tău, construit peste Telegram",
    body: [
      "Telegram păstrează orice fișier îi trimiți, dar n-a fost gândit niciodată ca să-l mai și găsești. TeleVault îi pune deasupra foldere, căutare și un manager de fișiere adevărat, iar octeții îi cară serverele Telegram.",
      "Vorbește direct cu MTProto, împarte fișierele mari în bucăți, nu păstrează de două ori același fișier și arată fiecare transfer în timp ce are loc.",
    ],
    standing: "Versiunea 1.5, încă în plină dezvoltare",
    madeWith: "O interfață React în TypeScript, peste un backend în Python cu FastAPI și PostgreSQL.",
    pictures: [],
  },
  peakplay: {
    period: "Din februarie până în aprilie 2026",
    summary: "Cele mai ascultate o sută de melodii din lume, actualizate în fiecare zi.",
    brief: "Cele mai ascultate o sută de melodii, zilnic",
    body: [
      "Ce ascultă planeta de fapt, într-un clasament făcut din milioane de redări și actualizat zilnic.",
      "Clasamentul e preluat o dată pe zi și păstrat, așa că pagina se deschide repede și are ce arăta și atunci când conexiunea nu merge. Primele trei își iau culorile de pe propria copertă.",
    ],
    standing: "Terminat",
    madeWith: "Scris în TypeScript cu React, pe funcțiile serverless de la Vercel.",
    pictures: [
      "Coperta",
      "Logoul",
    ],
  },
  "breakout-schematics": {
    period: "Din martie până în mai 2026",
    summary: "Un indicator TradingView pentru tipare de breakout cu probabilitate mare.",
    brief: "Un indicator TradingView pentru tipare de breakout",
    body: [
      "Urmărește o sesiune de consolidare configurabilă, fixează nivelurile de referință la închiderea ei și apoi cercetează fiecare lumânare după tipare structurate, cu praguri precise în pips.",
      "Fiecare familie de tipare rulează ca o mașină de stări independentă, așa că logica rămâne ușor de citit și semnalele rămân cinstite pe intervale de timp și instrumente diferite.",
    ],
    standing: "Versiunea 5.0",
    madeWith: "Scris în Pine Script.",
    pictures: [],
  },
};
