/**
 * Italian: everything Stefan says about himself, his work and how to reach him. Written in
 * the first person and by hand; the projects have a file of their own.
 *
 * Nothing said to a visitor gives them a gender: no "sei nato", no "benvenuto".
 */

import { Language, numbersIn } from "@/lib/i18n/language";

import { Chapter, StackFocus, Track } from "../journey";
import { KitGroup } from "../kit";
import { PassionKind } from "../passions";

const number = numbersIn(Language.Italian);

const NUMBERS = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci"];

/** "nove", but "12": small numbers are words in a sentence. */
function inWords(count: number): string {
  return NUMBERS[count] ?? String(count);
}

const list = new Intl.ListFormat("it-IT", { type: "conjunction" });

export const STORY = {
  profile: {
    role: "Sviluppatore full stack e designer",
    location: "Ostuni, Puglia, Italia",
    locationNote: "La “Città Bianca” del Sud Italia. Di base lavoro da remoto.",
    /** Beside the role on the first scene: where, and that it does not matter. */
    whereabouts: "Ostuni, Italia. Da remoto.",
    /** What readers of the plain text are told first. */
    lede: "Sviluppatore full stack, designer e videomaker autodidatta.",
    /** The one sentence an employer reads. */
    pitch: "Costruisco prodotti web da cima a fondo: architettura, dati, interfaccia, animazioni.",
    intro: [
      "Costruisco prodotti web da cima a fondo: architettura, dati, interfaccia, animazioni. Ho cominciato nel 2017 con PHP su un tablet, perché un bot di Telegram su cui contavo era stato abbandonato, e da allora non ho più smesso.",
      "Quasi tutto quello che so l’ho imparato da solo. Il resto l’ho imparato rompendo prima qualcosa.",
    ],
    principles: [
      {
        title: "Il bello sono i problemi",
        body: "Mi piace smontare un problema, dividerlo in pezzi abbastanza piccoli da tenere in mano e poi chiuderli uno alla volta. Senza difficoltà, senza cadere e rialzarsi, non si cresce. Quest’idea è letteralmente il mio nome.",
      },
      {
        title: "So di non sapere",
        body: "Socrate ci è arrivato prima di me. Trovarmi davanti una tecnologia che non ho mai toccato è la parte che mi piace di più, perché è lì che cresco.",
      },
      {
        title: "O finisco o non comincio",
        body: "Una volta i progetti li cancellavo, piuttosto che lasciarli a metà. Mi è passata quando ho imparato a dividere i problemi grandi in problemi piccoli.",
      },
      {
        title: "Ci posso provare",
        body: "Non dico mai “non lo so fare”. Dico “fammici pensare”. Adattarmi e imparare in fretta è la capacità di cui mi fido di più.",
      },
      {
        title: "Il lavoro sono i dettagli",
        body: "“Tanto non se ne accorge nessuno” non è una ragione. La forma conta quanto il contenuto.",
      },
      {
        title: "Divertirsi è facoltativo, finire no",
        body: "Quando decido che un problema è mio, lo risolvo, che quel giorno ne abbia voglia o no.",
      },
      {
        title: "Le fondamenta sono open source",
        body: "Quasi tutto il grande software poggia lì sopra. Anche gran parte di quello che faccio io è alla luce del sole, questo sito compreso.",
      },
      {
        title: "Gli strumenti me li faccio io",
        body: "Su misura per come lavoro e per come sono fatto, così le cose si comportano come serve a me.",
      },
    ],
    /** The same facts as the letter, one per line, for readers that are machines. */
    facts: [
      { label: "Vive a", value: "Ostuni, Italia" },
      { label: "Lingue", value: "Italiano, inglese, romeno" },
      { label: "Sta imparando", value: "Cinese mandarino" },
      { label: "Come lavora", value: "Da remoto, con team distribuiti" },
    ],
    learning: {
      title: "Adesso sto imparando il cinese",
      body: "Viene da un’ammirazione di lunga data per la cultura cinese e per quella giapponese: il calore e la genuinità della prima, il profondo rispetto della seconda.",
    },
  },

  /** The About scene, written as the letter it is. The introduction stands after its first line. */
  letter: {
    /** Two numbers in it change once a year. */
    first: (age: number, coding: number) =>
      `Sono Stefan. Ho ${age} anni, e ${inWords(coding)} li ho passati a scrivere codice.`,
    principlesTitle: "Come la penso",
    closing: [
      "Vivo a Ostuni, la “Città Bianca” del Sud Italia, e lavoro da remoto, con team sparsi un po’ dappertutto.",
      "Parlo italiano, inglese e romeno, e sto imparando il cinese mandarino. Viene da un’ammirazione di lunga data per la cultura cinese e per quella giapponese: il calore e la genuinità della prima, il profondo rispetto della seconda.",
    ],
  },

  contact: {
    title: "Scrivimi",
    body: ["Un posto in un team, un lavoro da freelance o anche solo una domanda: va bene tutto."],
    availability: "Disponibile per lavoro da remoto e team distribuiti.",
    responseTime: "Di solito risponde in un giorno o due.",
    /** The same promise in the first person, for the page itself. */
    promise: "Di solito rispondo in un giorno\u00a0o\u00a0due.",
    copy: "Copia",
    copied: "Copiato",
    form: {
      title: "Oppure scrivi qui",
      name: "Nome",
      email: "Email",
      message: "Messaggio",
      send: "Invia il messaggio",
      sending: "Invio in corso",
      sent: "Grazie. Il tuo messaggio mi è arrivato, e avrà una risposta.",
      /** The address follows, as a link. */
      failed: "Non è partito. Quello che hai scritto è ancora qui: riprova, oppure scrivi a",
      missingName: "Come ti chiami?",
      missingEmail: "Mi serve un indirizzo a cui rispondere.",
      wrongEmail: "Questo indirizzo sembra incompleto.",
      shortMessage: "Qualche parola in più, per favore: almeno dieci caratteri.",
    },
    elsewhere: "Altrove",
    curriculum: "Scarica il CV",
    credits: "Crediti",
  },

  /** The journal has no entries yet, and says so. */
  journal: {
    title: "Ancora niente da leggere",
    body: [
      "Saranno appunti sullo sviluppo, sul design e sul mestiere che c’è dietro ai video, in un piccolo CMS tutto mio invece che sulla piattaforma di qualcun altro.",
    ],
    badge: "Non ancora",
    line: "Qui non c’è ancora niente da leggere.",
    /** The address follows, as a link. */
    invitation: "Se vuoi sapere quando esce il primo, scrivimi e te lo dico:",
  },

  channel: {
    opened: "24 marzo 2021",
    body: [
      "Monto video dal 2019: prima con Windows Movie Maker e Bandicam, poi con Sony Vegas e la suite Adobe, e alla fine con DaVinci Resolve, che uso ancora oggi per tutto.",
      "Il canale è rimasto in silenzio per qualche anno, mentre la scuola, il codice e la vita avevano la precedenza. È tornato a settembre 2024 con i video e, soprattutto, con le dirette.",
    ],
    visit: "Vai al canale",
    toolsSentence: "Fatto con DaVinci Resolve, After Effects, Photoshop e OBS.",
    /**
     * The channel's numbers, as something a person would say. Both are rounded down first.
     * `views` is in millions once there are any, and then `millions` is true.
     */
    numbers: (subscribers: string, views: number, viewsText: string, millions: boolean) => {
      const watched = !millions
        ? `più di ${viewsText} volte`
        : views === 1
          ? "più di un milione di volte"
          : `più di ${viewsText} milioni di volte`;
      return `Il canale è nato il 24 marzo 2021. Oggi ha più di ${subscribers} iscritti, e i suoi video sono stati guardati ${watched}.`;
    },
  },

  passions: {
    [PassionKind.Gaming]: {
      title: "Videogiochi",
      body: [
        "Genshin Impact prima di tutto il resto. È un lavoro molto più ragionato di quanto faccia pensare la sua fama, e sul perché ho un intero saggio.",
        "Cyberpunk 2077 e Red Dead Redemption per il motivo opposto: mondi che ti restano dentro perché continuano a riportarti alla vita vera.",
      ],
      notes: ["Genshin Impact", "Cyberpunk 2077", "Red Dead Redemption"],
    },
    [PassionKind.Music]: {
      title: "Musica",
      body: [
        "Suono il tamburello con Li Spizzicusi, un gruppo folk di Carovigno. Lezioni di chitarra alle medie, il pianoforte imparato da solo, e un debole da sempre per le colonne sonore orchestrali dei videogiochi.",
        "Se prendo sul serio la musica dei videogiochi è merito di Yu-Peng Chen e di HoYo-Mix. Evan Call li segue da vicino.",
      ],
      notes: ["Tamburello", "Chitarra", "Pianoforte", "HoYo-Mix"],
    },
    [PassionKind.Editing]: {
      title: "Montaggio video",
      body: [
        "Raccontare una storia o spiegare un’emozione con le immagini, la musica e il suono per me è quasi alchimia. È anche la cosa che dà più forma alle mie interfacce: ritmo, tempi, misura.",
      ],
      notes: ["DaVinci Resolve", "Animazione", "Sound design"],
    },
    [PassionKind.Writing]: {
      title: "Scrittura",
      body: [
        "Sto scrivendo il mio primo libro, Spiriti dell’Oblio, una saga fantasy classica. Sì, una saga: i seguiti sono già in programma.",
      ],
      notes: ["Spiriti dell’Oblio", "Fantasy", "Worldbuilding"],
    },
  },

  kit: {
    groups: {
      [KitGroup.Languages]: { group: "Linguaggi", note: "Dal 2017, quello giusto per il problema." },
      [KitGroup.Frameworks]: {
        group: "Framework e runtime",
        note: "Qui si fa gran parte del lavoro di ogni giorno.",
      },
      [KitGroup.Data]: { group: "Dati", note: "Relazionali di base, a documenti quando se lo meritano." },
      [KitGroup.Systems]: {
        group: "Sistemi e deploy",
        note: "Linux a casa, e poi dappertutto, da una VPS all’edge.",
      },
      [KitGroup.Design]: { group: "Design e video", note: "L’altra metà del mestiere." },
    },
    projects: "Nei miei progetti",
    projectsNote: "Il numero piccolo dice in quanti di questi c’è uno strumento.",
    /** After the name of a tool, for whoever is listening: "Tailwind, in Greenlit, TeleVault e PeakPlay". */
    where: (projects: readonly string[]) => `, in ${list.format(projects)}`,
  },

  trajectory: {
    tracks: "Due tracce",
    track: { [Track.Engineering]: "Sviluppo", [Track.Craft]: "Video" },
    forum: "Le domande sono ancora lì",
    /** After the year a chapter began, when it went on: "2021 fino al 2022". */
    until: (year: number) => `fino al ${year}`,
    focus: {
      [StackFocus.Backend]: "Backend",
      [StackFocus.BackendLeaning]: "Soprattutto backend",
      [StackFocus.Balanced]: "Full stack",
      [StackFocus.Agentic]: "Full stack, con agenti",
      [StackFocus.Media]: "Multimedia",
    },
    chapters: {
      [Chapter.Tablet]: {
        title: "PHP su un tablet",
        body: "Il bot per creare bot che usavo su Telegram era stato abbandonato dal suo sviluppatore, così me ne sono scritto uno. Programmavo su un tablet e su un telefono, perché il portatile di casa era di mio padre.",
        tags: ["PHP", "Telegram Bot API"],
      },
      [Chapter.Python]: {
        title: "Entra in scena Python",
        body: "Un anno di esperimenti: script, piccole automazioni, e un’idea molto più chiara di come un linguaggio dovrebbe adattarsi a un problema.",
        tags: ["Python"],
      },
      [Chapter.Laptop]: {
        title: "Un portatile, C# e i primi siti brutti",
        body: "Il portatile è diventato un regalo e Unity è diventato l’obiettivo, così ho imparato C#. Nel frattempo, piccoli progetti in PHP e Python e i miei primi siti, che mi hanno insegnato HTML, CSS e un po’ di JavaScript.",
        tags: ["C#", "Unity", "HTML", "CSS"],
      },
      [Chapter.Java]: {
        title: "Java, Spigot e domande in pubblico",
        body: "Ho imparato Java per scrivermi da solo i plugin dei server di Minecraft. Le mie prime domande sugli strumenti, un po’ imbarazzanti, sono ancora sui forum di SpigotMC. Prima degli LLM si imparava così.",
        tags: ["Java", "Spigot"],
      },
      [Chapter.School]: {
        title: "Prima la scuola, il codice nei ritagli",
        body: "Ho rallentato per concentrarmi sulla matematica a scuola. Non è andata come previsto, ma nel tempo libero il mio Java continuava a migliorare, e quel linguaggio lo amavo davvero.",
        tags: ["Java"],
      },
      [Chapter.Web]: {
        title: "La svolta verso il web",
        body: "Con JavaScript si è fatto sul serio. Ho ripreso in mano le prime librerie che avessi mai toccato, Ajax e jQuery, ho smanettato con WordPress e Wix, e ho pubblicato i miei primi plugin per WordPress.",
        tags: ["JavaScript", "jQuery", "WordPress"],
      },
      [Chapter.React]: {
        title: "React, Next.js e il primo cliente",
        body: "React l’ho capito al volo, anche se avevo sottovalutato fin dove arriva. Backend e frontend sono cresciuti insieme, e la Sartoria Il Baco di Castelfranco Veneto è diventata il mio primo lavoro freelance pagato. Mediocre per gli standard di oggi, giusto per quel momento.",
        tags: ["React", "Next.js", "Freelance"],
      },
      [Chapter.Depth]: {
        title: "Profondità: interfaccia, animazione, design",
        body: "Shadcn, Radix, TanStack Query, three.js, GSAP e una pila di corsi di design. L’anno in cui la parte visiva ha raggiunto quella tecnica.",
        tags: ["three.js", "GSAP", "Radix", "Design"],
      },
      [Chapter.Agents]: {
        title: "Programmare con gli agenti",
        body: "Gli agenti AI sono entrati nel lavoro di ogni giorno. A rendere possibile una cosa come Demido Studio, però, sono ancora l’architettura e la capacità di risolvere problemi imparate negli anni prima.",
        tags: ["Agenti", "Architettura", "TypeScript"],
      },
      [Chapter.MovieMaker]: {
        title: "Bandicam e Movie Maker",
        body: "Il primo portatile ha voluto dire anche i primi video, fatti all’ombra dei creator italiani che guardavo: Favij, Gabby16Bit, St3pny e altri.",
        tags: ["Windows Movie Maker", "Bandicam"],
      },
      [Chapter.Thousand]: {
        title: "Mille iscritti",
        body: "Ho chiuso il primo canale alla fine del 2019, ne ho aperto un secondo e ho superato i mille iscritti prima della fine del 2020. PowerDirector, poi Sony Vegas Pro per più di sei mesi.",
        tags: ["Sony Vegas Pro", "Montaggio"],
      },
      [Chapter.Channel]: {
        title: "Nasce il canale di oggi",
        body: "Aperto il 24 marzo 2021 e poi lasciato in silenzio: la scuola, il codice, le persone, e un po’ di burnout. Ho continuato a montare lo stesso, a volte solo per divertirmi.",
        tags: ["YouTube"],
      },
      [Chapter.Adobe]: {
        title: "Gli anni di Adobe",
        body: "Photoshop, Premiere Pro e After Effects, imparati come si deve e non per caso.",
        tags: ["Photoshop", "Premiere Pro", "After Effects"],
      },
      [Chapter.Live]: {
        title: "elpideus va in diretta",
        body: "Verso settembre 2024 il nuovo canale ha cominciato a pubblicare, e soprattutto a trasmettere in diretta.",
        tags: ["Streaming"],
      },
      [Chapter.Resolve]: {
        title: "DaVinci Resolve, e un pubblico",
        body: `Resolve ha preso il posto di tutto il resto, e lo uso ancora oggi per ogni cosa. Il canale ha superato i ${number(1400)} iscritti e il milione di visualizzazioni.`,
        tags: ["DaVinci Resolve"],
      },
    },
  },
};
