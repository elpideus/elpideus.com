/** Romanian: what search engines, link previews and readers of the plain text are told. */

import { StarId } from "@/lib/graph/types";
import { Language, numbersIn } from "@/lib/i18n/language";

import type { Pages } from "../pages";
import { ProjectLinkKind } from "../projects";

import { counted } from "./numerals";

const number = numbersIn(Language.Romanian);

export const PAGES: Pages = {
  site: "Portofoliul lui Stefan Narcis Cucoranu, dezvoltator full stack, designer și creator video din Ostuni, Italia. Proiecte, instrumente și poveste, printre stele adevărate.",

  sections: {
    [StarId.Sirius]: {
      description:
        "Programator full stack, designer și creator video autodidact din Ostuni, Italia, disponibil pentru lucru la distanță. Vezi proiectele sau descarcă CV-ul.",
      heading: "Stefan Narcis Cucoranu, dezvoltator full stack și designer",
      summary:
        "Stefan Narcis Cucoranu, pe internet elpideus, este dezvoltator full stack, designer și creator video autodidact. Locuiește la Ostuni, în Puglia, Italia, și lucrează de la distanță cu echipe distribuite. Construiește produse web de la cap la coadă: arhitectură, date, interfață și animație, mai ales în TypeScript, React și Next.js.",
      line: "Cine vorbește, și de unde.",
    },
    [StarId.Vega]: {
      description:
        "Cum lucrează Stefan Narcis Cucoranu și ce crede despre software: autodidact din 2017, întâi problema, obsedat de detalii, open source din start.",
      heading: "Despre Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu face software din 2017, când a scris pe o tabletă primul lui bot de Telegram, în PHP. Aproape tot ce se vede pe acest site a învățat singur, iar acestea sunt principiile pe care stă munca lui.",
      line: "Omul din spatele codului și cum gândește.",
    },
    [StarId.Polaris]: {
      description:
        "Cum a învățat Stefan Narcis Cucoranu să programeze: PHP în 2017, Python, C#, Java, apoi React și Next.js, cu ani de montaj video în paralel.",
      heading: "Parcurs, câte un an pe rând",
      summary:
        "An cu an, cum a învățat Stefan Narcis Cucoranu să facă software și montaj video: de la primul bot în PHP, scris pe o tabletă în 2017, la programarea cu agenți AI de azi, în TypeScript.",
      line: "Zece ani de învățat, câte un an pe rând.",
    },
    [StarId.Betelgeuse]: {
      description:
        "Opt proiecte ale unui programator full stack: Orither, Greenlit, Demido Studio, TeleVault, Agrisense, PeakPlay și altele, cele mai multe open source.",
      heading: "Proiecte",
      summary:
        "Opt proiecte: telefonul Android pe calculator, o bibliotecă media cu editor video pentru studiouri, un harness pentru modele AI mici, o platformă IoT pentru agricultură, stocare în cloud peste Telegram, un clasament muzical zilnic, site-ul unui grup folk și un indicator TradingView.",
      line: "Lucrări terminate, repository-uri vii și clienți.",
    },
    [StarId.Rigel]: {
      description: `Stefan Narcis Cucoranu face montaj video din 2019, acum în DaVinci Resolve. Canalul elpideus a trecut de ${counted(1400, "abonați", number(1400))} și de un milion de vizualizări.`,
      heading: "Studio",
      summary:
        "Cealaltă jumătate a meseriei: montaj video din 2019, trecând prin Windows Movie Maker, Sony Vegas și suita Adobe, iar acum în DaVinci Resolve, publicat pe canalul de YouTube elpideus.",
      line: "Video, montaj și canalul elpideus.",
    },
    [StarId.Antares]: {
      description:
        "Limbajele, framework-urile, bazele de date și instrumentele cu care Stefan Narcis Cucoranu lucrează zilnic și în care dintre proiectele lui se găsesc.",
      heading: "Instrumente",
      summary:
        "Limbaje, framework-uri, baze de date, sisteme și instrumente creative cu care Stefan Narcis Cucoranu lucrează zi de zi, grupate după ce fac ele de fapt.",
      line: "Limbaje, runtime-uri, date și deploy.",
    },
    [StarId.Aldebaran]: {
      description:
        "Ce îi alimentează munca: Genshin Impact și Cyberpunk 2077, tamburello în grupul folk Li Spizzicusi, montajul video și o saga fantasy în lucru.",
      heading: "Pasiuni",
      summary:
        "Jocuri, muzică, montaj video și scris: preocupările care dau formă felului în care Stefan Narcis Cucoranu desenează interfețe și dă ritm unei lucrări.",
      line: "Muzică, jocuri, scris și tot ce alimentează restul.",
    },
    [StarId.Proxima]: {
      description:
        "Însemnările lui Stefan Narcis Cucoranu despre programare, design și video vor apărea aici, pe un mic CMS al lui. Deocamdată nu e nimic de citit.",
      heading: "Jurnal",
      summary:
        "Jurnalul nu s-a aprins încă. Va aduna însemnări despre programare, design și meseria din spatele videoclipurilor, publicate pe un mic CMS făcut pe măsură.",
      line: "Un loc de scris care încă nu s-a aprins.",
    },
    [StarId.Canopus]: {
      description:
        "Cauți un dezvoltator web la distanță? Stefan Narcis Cucoranu lucrează cu echipe distribuite și răspunde de obicei într-o zi sau două.",
      heading: "Scrie-i lui Stefan Narcis Cucoranu",
      summary:
        "Stefan Narcis Cucoranu este disponibil pentru posturi la distanță, proiecte freelance și colaborări și răspunde de obicei într-o zi sau două.",
      line: "Ajunge și un salut. Mesajele se citesc și primesc răspuns.",
    },
  },

  projects: {
    orither:
      "Mesajele, apelurile, pozele, fișierele și ecranul telefonului pe un calculator cu Linux sau Windows. Alternativă open source la Phone Link și KDE Connect.",
    greenlit:
      "Bibliotecă media, review și editor video self-hosted pentru studiouri. Observații exact pe cadru, postări programate pe patru platforme, open source.",
    "demido-studio":
      "Un harness AI open source care face utile modelele lingvistice mici: întâi alegerea instrumentului, planuri pas cu pas și un sandbox pe Linux.",
    lispizzicusi:
      "Temă și plugin-uri WordPress scrise de mână pentru Li Spizzicusi, un grup folk din Puglia, cu un panou care arată doar ce folosesc ei.",
    agrisense:
      "O platformă web pentru dispozitive IoT agricole, cu culturile urmărite în timp real. Făcută de la cap la coadă cu Next.js, React, Supabase și PostgreSQL.",
    televault:
      "Stocare în cloud self-hosted peste Telegram, cu foldere, căutare și un manager de fișiere adevărat. Open source, în React, Python, FastAPI și PostgreSQL.",
    peakplay:
      "Cele mai ascultate o sută de melodii din lume, într-un clasament făcut din milioane de redări și actualizat zilnic. Open source, în TypeScript și React.",
    "breakout-schematics":
      "Un indicator TradingView în Pine Script care găsește tipare de breakout cu probabilitate mare, cu o mașină de stări independentă pentru fiecare familie.",
  },

  lost: {
    title: "Pagina nu a fost găsită",
    description: "La adresa aceasta nu e nicio pagină.",
  },

  yourStar: {
    title: "În ce an te-ai născut?",
    description:
      "Găsește steaua adevărată a cărei lumină a plecat în anul în care te-ai născut și ajunge la tine în seara asta. Din portofoliul lui Stefan Narcis Cucoranu.",
    how: "Lumina are nevoie de ani ca să străbată spațiul dintre stele. Pentru aproape orice an de la 1916 încoace există o stea adevărată exact la distanța la care lumina din seara asta e de vârsta ta.",
    cardLine: "O stea îți trimite lumina ei de atunci încoace.",
    mention: "Găsește steaua a cărei lumină a plecat în anul în care te-ai născut",
    starTitle: (star, distance) => `${star}, la ${distance} de aici`,
    away: (distance) => `la ${distance} de aici`,
    starDescription: (star, constellation, distance) =>
      `${star} este o stea adevărată din constelația ${constellation}, la ${distance}. Găsește-o pe cea din anul în care te-ai născut.`,
  },

  labels: {
    home: "Acasă",
    sections: "Secțiuni",
    languages: "Pagina aceasta în alte limbi",
    name: "Nume",
    knownAs: "Pe internet",
    role: "Rol",
    age: "Vârstă",
    coding: "Scrie cod de",
    years: (years) => (years === 1 ? "un an" : counted(years, "ani")),
    location: "Unde",
    status: "Stadiu",
    period: "Perioadă",
    client: "Client",
    stack: "Stack",
    tools: "Instrumente",
    channelOpened: (date) => `Canal deschis pe ${date}.`,
    onYouTube: (name) => `${name} pe YouTube`,
    reel: "Un eseu video de elpideus despre motivele pentru care Genshin Impact e mult mai atent gândit decât ar zice reputația lui.",
    curriculum: (name) => `Descarcă CV-ul lui ${name} în format PDF`,
    projectsBy: (name) => `Proiectele lui ${name}`,
    links: {
      [ProjectLinkKind.Repository]: "Repository",
      [ProjectLinkKind.Website]: "Site",
    },
    crafts: [
      "Dezvoltare web full stack",
      "Arhitectură frontend",
      "Design de interfețe",
      "Montaj video",
    ],
  },
};
