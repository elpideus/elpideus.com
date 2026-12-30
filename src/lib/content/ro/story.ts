/**
 * Romanian: everything Stefan says about himself, his work and how to reach him. Written in
 * the first person and by hand; the projects have a file of their own.
 */

import { Language, numbersIn } from "@/lib/i18n/language";

import { Chapter, StackFocus, Track } from "../journey";
import { KitGroup } from "../kit";
import { PassionKind } from "../passions";

import { counted } from "./numerals";

const number = numbersIn(Language.Romanian);

const NUMBERS = ["zero", "unul", "doi", "trei", "patru", "cinci", "șase", "șapte", "opt", "nouă", "zece"];

/** "nouă dintre ei", but "12 dintre ei": small numbers are words in a sentence. */
function inWords(count: number): string {
  return NUMBERS[count] ?? String(count);
}

const list = new Intl.ListFormat("ro-RO", { type: "conjunction" });

export const STORY = {
  profile: {
    role: "Dezvoltator full stack și designer",
    location: "Ostuni, Puglia, Italia",
    locationNote: "„Orașul Alb” din sudul Italiei. De regulă lucrez de la distanță.",
    /** Beside the role on the first scene: where, and that it does not matter. */
    whereabouts: "Ostuni, Italia. Remote.",
    /** What readers of the plain text are told first. */
    lede: "Dezvoltator full stack, designer și creator video autodidact.",
    /** The one sentence an employer reads. */
    pitch: "Construiesc produse web de la cap la coadă: arhitectură, date, interfață, animație.",
    intro: [
      "Construiesc produse web de la cap la coadă: arhitectură, date, interfață, animație. Am început în 2017 cu PHP, pe o tabletă, pentru că un bot de Telegram pe care mă bazam fusese abandonat, și de atunci nu m-am mai oprit.",
      "Aproape tot ce știu am învățat singur. Restul l-am învățat stricând mai întâi ceva.",
    ],
    principles: [
      {
        title: "Tot farmecul e în probleme",
        body: "Îmi place să desfac o problemă, s-o împart în bucăți destul de mici cât să le pot ține în mână și apoi să le închid una câte una. Nu crești fără greutăți, fără să cazi și să te ridici la loc. Ideea asta e, la propriu, numele meu.",
      },
      {
        title: "Știu că nu știu",
        body: "Socrate a ajuns acolo primul. Cel mai mult îmi place să dau peste o tehnologie de care nu m-am atins niciodată, pentru că acolo cresc.",
      },
      {
        title: "Ori termin, ori nu încep",
        body: "Înainte îmi ștergeam proiectele, numai să nu le las pe jumătate. Mi-a trecut când am învățat să împart problemele mari în probleme mici.",
      },
      {
        title: "Pot să încerc",
        body: "Nu spun niciodată „nu pot”. Spun „lasă-mă să mă gândesc”. Să mă adaptez și să învăț repede e lucrul pe care mă bazez cel mai mult.",
      },
      {
        title: "Munca stă în detalii",
        body: "„Oricum nu observă nimeni” nu e un motiv. Forma contează la fel de mult ca fondul.",
      },
      {
        title: "Distracția e opțională, terminatul nu",
        body: "Odată ce hotărăsc că o problemă e a mea, o rezolv, fie că am chef în ziua aia, fie că nu.",
      },
      {
        title: "La temelie e open source",
        body: "Mai tot softul mare stă pe el. Și cea mai mare parte din ce fac eu e la vedere, inclusiv site-ul acesta.",
      },
      {
        title: "Îmi fac singur uneltele",
        body: "Croite după cum lucrez și după cum sunt, ca lucrurile să se poarte așa cum am eu nevoie.",
      },
    ],
    /** The same facts as the letter, one per line, for readers that are machines. */
    facts: [
      { label: "Locuiește la", value: "Ostuni, Italia" },
      { label: "Limbi", value: "Italiană, engleză, română" },
      { label: "Învață", value: "Chineză mandarină" },
      { label: "Cum lucrează", value: "De la distanță, cu echipe distribuite" },
    ],
    learning: {
      title: "Acum învăț chineză",
      body: "Vine dintr-o admirație mai veche pentru cultura chineză și pentru cea japoneză: căldura și omenia uneia, respectul adânc al celeilalte.",
    },
  },

  /** The About scene, written as the letter it is. The introduction stands after its first line. */
  letter: {
    /** Two numbers in it change once a year. */
    first: (age: number, coding: number) =>
      `Eu sunt Stefan. Am ${counted(age, "ani")}, iar ${inWords(coding)} dintre ei i-am petrecut scriind cod.`,
    principlesTitle: "Cum văd eu lucrurile",
    closing: [
      "Locuiesc la Ostuni, „Orașul Alb” din sudul Italiei, și lucrez de la distanță, cu echipe răspândite care pe unde.",
      "Vorbesc italiana, engleza și româna, iar acum învăț chineza mandarină. Vine dintr-o admirație mai veche pentru cultura chineză și pentru cea japoneză: căldura și omenia uneia, respectul adânc al celeilalte.",
    ],
  },

  contact: {
    title: "Scrie-mi",
    body: ["Un post, un proiect freelance sau doar o întrebare: orice e binevenit."],
    availability: "Disponibil pentru lucru la distanță și echipe distribuite.",
    responseTime: "De obicei răspunde într-o zi sau două.",
    /** The same promise in the first person, for the page itself. */
    promise: "De obicei răspund într-o zi\u00a0sau\u00a0două.",
    copy: "Copiază",
    copied: "Copiat",
    form: {
      title: "Sau scrie aici",
      name: "Nume",
      email: "Email",
      message: "Mesaj",
      send: "Trimite mesajul",
      sending: "Se trimite",
      sent: "Mulțumesc. Mesajul tău a ajuns la mine și va primi un răspuns.",
      /** The address follows, as a link. */
      failed: "Mesajul nu a plecat. Ce ai scris e încă aici: mai încearcă o dată sau scrie la",
      missingName: "Cum te cheamă?",
      missingEmail: "Îmi trebuie o adresă la care să răspund.",
      wrongEmail: "Adresa asta pare incompletă.",
      shortMessage: "Încă vreo câteva cuvinte, te rog: măcar zece caractere.",
    },
    elsewhere: "În altă parte",
    curriculum: "Descarcă CV-ul",
    credits: "Generic",
  },

  /** The journal has no entries yet, and says so. */
  journal: {
    title: "Încă nimic de citit",
    body: [
      "Vor fi însemnări despre programare, design și meseria din spatele videoclipurilor, pe un mic CMS al meu, nu pe platforma altcuiva.",
    ],
    badge: "Încă nu",
    line: "Aici nu e încă nimic de citit.",
    /** The address follows, as a link. */
    invitation: "Dacă vrei să știi când apare prima, scrie-mi și îți spun:",
  },

  channel: {
    opened: "24 martie 2021",
    body: [
      "Fac montaj din 2019: de la Windows Movie Maker și Bandicam la Sony Vegas, la suita Adobe și, până la urmă, la DaVinci Resolve, cu care fac totul și azi.",
      "Canalul a tăcut câțiva ani, cât timp școala, codul și viața au avut întâietate. S-a întors în septembrie 2024, cu videoclipuri și, mai ales, cu transmisiuni live.",
    ],
    visit: "Vezi canalul",
    toolsSentence: "Făcut cu DaVinci Resolve, After Effects, Photoshop și OBS.",
    /**
     * The channel's numbers, as something a person would say. Both are rounded down first.
     * `views` is in millions once there are any, and then `millions` is true.
     */
    numbers: (subscribers: string, views: number, viewsText: string, millions: boolean) => {
      // The subscribers arrive written ("1.400"), and what follows depends on the figure.
      const people = counted(Number(subscribers.replace(/\D/g, "")), "abonați", subscribers);
      const watched = !millions
        ? `de peste ${counted(views, "ori", viewsText)}`
        : views === 1
          ? "de peste un milion de ori"
          : `de peste ${counted(views, "milioane", viewsText)} de ori`;
      return `Canalul s-a deschis pe 24 martie 2021. Azi are peste ${people}, iar videoclipurile lui au fost văzute ${watched}.`;
    },
  },

  passions: {
    [PassionKind.Gaming]: {
      title: "Jocuri",
      body: [
        "Genshin Impact, înainte de orice altceva. E mult mai atent gândit decât ar zice reputația lui, iar despre asta am un eseu întreg.",
        "Cyberpunk 2077 și Red Dead Redemption, din motivul opus: lumi care rămân cu tine pentru că te trimit mereu înapoi la viața adevărată.",
      ],
      notes: ["Genshin Impact", "Cyberpunk 2077", "Red Dead Redemption"],
    },
    [PassionKind.Music]: {
      title: "Muzică",
      body: [
        "Cânt la tamburello în Li Spizzicusi, un grup folk din Carovigno. Lecții de chitară în gimnaziu, pian învățat de unul singur și o slăbiciune fără leac pentru coloanele sonore orchestrale din jocuri.",
        "Yu-Peng Chen și HoYo-Mix sunt motivul pentru care iau în serios muzica din jocuri. Evan Call vine imediat după ei.",
      ],
      notes: ["Tamburello", "Chitară", "Pian", "HoYo-Mix"],
    },
    [PassionKind.Editing]: {
      title: "Montaj video",
      body: [
        "Să spui o poveste sau să explici un sentiment cu imagini, muzică și sunet e, pentru mine, aproape alchimie. E și lucrul care îmi modelează cel mai mult interfețele: ritm, tempo, măsură.",
      ],
      notes: ["DaVinci Resolve", "Animație", "Sound design"],
    },
    [PassionKind.Writing]: {
      title: "Scris",
      body: [
        "Scriu la prima mea carte, Spiriti dell’Oblio, o saga fantasy clasică. Da, o saga: continuările sunt deja plănuite.",
      ],
      notes: ["Spiriti dell’Oblio", "Fantasy", "Worldbuilding"],
    },
  },

  kit: {
    groups: {
      [KitGroup.Languages]: { group: "Limbaje", note: "Din 2017, cel potrivit pentru problemă." },
      [KitGroup.Frameworks]: {
        group: "Framework-uri și runtime-uri",
        note: "Unde se petrece cea mai mare parte din munca de zi cu zi.",
      },
      [KitGroup.Data]: { group: "Date", note: "Relaționale din start, pe documente când merită." },
      [KitGroup.Systems]: {
        group: "Sisteme și deploy",
        note: "Linux acasă, apoi peste tot, de la un VPS până la edge.",
      },
      [KitGroup.Design]: { group: "Design și video", note: "Cealaltă jumătate a meseriei." },
    },
    projects: "În proiectele mele",
    projectsNote: "Cifra mică spune în câte dintre ele se găsește un instrument.",
    /** After the name of a tool, for whoever is listening: "Tailwind, în Greenlit, TeleVault și PeakPlay". */
    where: (projects: readonly string[]) => `, în ${list.format(projects)}`,
  },

  trajectory: {
    tracks: "Două piste",
    track: { [Track.Engineering]: "Programare", [Track.Craft]: "Video" },
    forum: "Întrebările sunt încă acolo",
    /** After the year a chapter began, when it went on: "2021 până în 2022". */
    until: (year: number) => `până în ${year}`,
    focus: {
      [StackFocus.Backend]: "Backend",
      [StackFocus.BackendLeaning]: "Mai mult backend",
      [StackFocus.Balanced]: "Full stack",
      [StackFocus.Agentic]: "Full stack, cu agenți",
      [StackFocus.Media]: "Multimedia",
    },
    chapters: {
      [Chapter.Tablet]: {
        title: "PHP pe o tabletă",
        body: "Botul de făcut boți pe care îl foloseam pe Telegram fusese abandonat de dezvoltatorul lui, așa că mi-am scris eu unul. Programam pe o tabletă și pe un telefon, pentru că laptopul familiei era al tatălui meu.",
        tags: ["PHP", "Telegram Bot API"],
      },
      [Chapter.Python]: {
        title: "Intră în scenă Python",
        body: "Un an de experimente: scripturi, mici automatizări și o idee mult mai clară despre cum ar trebui să se potrivească un limbaj cu o problemă.",
        tags: ["Python"],
      },
      [Chapter.Laptop]: {
        title: "Un laptop, C# și primele site-uri urâte",
        body: "Laptopul a devenit un cadou, iar Unity a devenit scopul, așa că am învățat C#. În paralel, proiecte mici în PHP și Python și primele mele site-uri, de la care am învățat HTML, CSS și puțin JavaScript.",
        tags: ["C#", "Unity", "HTML", "CSS"],
      },
      [Chapter.Java]: {
        title: "Java, Spigot și întrebări în public",
        body: "Am învățat Java ca să-mi scriu singur plugin-urile pentru servere de Minecraft. Primele mele întrebări despre unelte, ușor jenante, sunt încă pe forumurile SpigotMC. Așa se învăța înainte de LLM-uri.",
        tags: ["Java", "Spigot"],
      },
      [Chapter.School]: {
        title: "Întâi școala, codul printre picături",
        body: "Am încetinit ca să mă concentrez pe matematica de la școală. N-a ieșit cum plănuisem, dar în timpul liber mă făceam tot mai bun la Java, iar limbajul chiar îl iubeam.",
        tags: ["Java"],
      },
      [Chapter.Web]: {
        title: "Cotitura spre web",
        body: "JavaScript a devenit treabă serioasă. M-am întors la primele biblioteci de care m-am atins vreodată, Ajax și jQuery, am meșterit la WordPress și Wix și am publicat primele mele plugin-uri de WordPress.",
        tags: ["JavaScript", "jQuery", "WordPress"],
      },
      [Chapter.React]: {
        title: "React, Next.js și primul client",
        body: "React l-am prins din prima, deși am subestimat cât de departe ajunge. Backendul și frontendul au crescut împreună, iar Sartoria Il Baco din Castelfranco Veneto a devenit prima mea lucrare freelance plătită. Mediocră după standardele de azi, potrivită pentru vremea aceea.",
        tags: ["React", "Next.js", "Freelance"],
      },
      [Chapter.Depth]: {
        title: "Profunzime: interfață, animație, design",
        body: "Shadcn, Radix, TanStack Query, three.js, GSAP și un teanc de cursuri de design. Anul în care partea vizuală a ajuns-o din urmă pe cea tehnică.",
        tags: ["three.js", "GSAP", "Radix", "Design"],
      },
      [Chapter.Agents]: {
        title: "Programare cu agenți",
        body: "Agenții AI au intrat în munca de zi cu zi. Dar ceva ca Demido Studio e posibil tot datorită arhitecturii și felului de a rezolva probleme, învățate în anii dinainte.",
        tags: ["Agenți", "Arhitectură", "TypeScript"],
      },
      [Chapter.MovieMaker]: {
        title: "Bandicam și Movie Maker",
        body: "Primul laptop a însemnat și primele videoclipuri, făcute în umbra creatorilor italieni la care mă uitam: Favij, Gabby16Bit, St3pny și alții.",
        tags: ["Windows Movie Maker", "Bandicam"],
      },
      [Chapter.Thousand]: {
        title: "O mie de abonați",
        body: "Am închis primul canal la sfârșitul lui 2019, am deschis al doilea și am trecut de o mie de abonați înainte să se termine 2020. PowerDirector, apoi Sony Vegas Pro, mai bine de jumătate de an.",
        tags: ["Sony Vegas Pro", "Montaj"],
      },
      [Chapter.Channel]: {
        title: "Se deschide canalul de acum",
        body: "Deschis pe 24 martie 2021 și apoi lăsat în liniște: școală, cod, oameni și un pic de burnout. Am continuat să montez oricum, uneori doar de plăcere.",
        tags: ["YouTube"],
      },
      [Chapter.Adobe]: {
        title: "Anii Adobe",
        body: "Photoshop, Premiere Pro și After Effects, învățate cum trebuie, nu din întâmplare.",
        tags: ["Photoshop", "Premiere Pro", "After Effects"],
      },
      [Chapter.Live]: {
        title: "elpideus intră în direct",
        body: "Prin septembrie 2024, canalul nou a început să publice și, mai ales, să transmită live.",
        tags: ["Streaming"],
      },
      [Chapter.Resolve]: {
        title: "DaVinci Resolve și un public",
        body: `Resolve a luat locul tuturor celorlalte și fac totul în el și azi. Canalul a trecut de ${counted(1400, "abonați", number(1400))} și de un milion de vizualizări.`,
        tags: ["DaVinci Resolve"],
      },
    },
  },
};
