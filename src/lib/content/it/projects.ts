/**
 * Italian: what each project is for, how it works and what its pictures show.
 *
 * The decisions told here come from the projects themselves (see `.agents/content.md`):
 * if one of them changes there, change it here, and in the other languages.
 */

import type { ProjectSlug, ProjectWords } from "../projects";

export const PROJECTS: Readonly<Record<ProjectSlug, ProjectWords>> = {
  orither: {
    period: "Da novembre 2026 a oggi",
    summary: "Il tuo telefono Android, sul tuo computer Linux o Windows.",
    brief: "Il tuo telefono Android, sul computer",
    body: [
      "Il telefono vibra mentre sei al computer. Orither esiste perché tu possa lasciarlo dov’è.",
      "Colleghi il telefono una volta sola, e messaggi, chiamate, notifiche, foto, file e schermo sono a un clic, a casa o dall’altra parte del mondo. Le sue app si aprono in finestre tutte loro, come se fossero installate sul computer. Funziona anche al contrario: il telefono diventa il trackpad del computer, la tastiera, il secondo schermo, l’altoparlante, il microfono e la webcam.",
      "Dove tirare a indovinare potrebbe fare danni, si rifiuta. Se sul telefono due conversazioni hanno lo stesso nome, non invia niente e te lo dice, perché un messaggio mandato alla persona sbagliata non si può riprendere. E quando il computer smette di ascoltare, il microfono e la fotocamera del telefono si spengono in pochi secondi, così non restano mai accesi per nessuno.",
      "È un’alternativa open source a Phone Link e KDE Connect, senza account, senza pubblicità e senza tracciamento. Ogni aggiornamento è firmato, e il sito è in dieci lingue, con un filmato di un minuto.",
    ],
    standing: "Già disponibile, versione 1.0",
    madeWith:
      "La parte desktop è scritta in Rust e TypeScript con Tauri e React, l’app Android in Kotlin con Jetpack Compose.",
    pictures: [
      "La pagina iniziale di Orither: la ricerca, le app del telefono, le notifiche e le chat",
      "Le foto del telefono, sul computer",
      "La configurazione di un telefono: quello che Orither attiva, e nient’altro",
    ],
  },
  greenlit: {
    period: "Da novembre 2026 a oggi",
    summary: "Libreria multimediale, sala di revisione e video editor per studi, da tenere sul proprio server.",
    brief: "Libreria media, revisione e montaggio video",
    body: [
      "Il girato sta in un’app, le note arrivano in una chat, il montaggio vive da un’altra parte e i post escono da altre quattro. Greenlit mette tutto in una stanza sola, sul tuo server.",
      "Chi revisiona lascia le note sul fotogramma esatto e dà il via libera al montaggio. Quello che è approvato si programma su Instagram, Facebook, TikTok e YouTube, sempre da lì.",
      "L’anteprima e l’esportazione sono lo stesso programma. Un film si riproduce dal vivo nel browser, senza renderizzare niente prima, e per esportarlo il server apre quella stessa pagina e la cattura fotogramma per fotogramma. Così quello che è stato approvato è quello che esce.",
      "Persone e agenti AI lavorano fianco a fianco sulla stessa timeline: gli agenti si collegano attraverso un server MCP con 67 strumenti, e ogni editor aperto si aggiorna mentre lavorano.",
    ],
    standing: "In pieno sviluppo",
    madeWith:
      "Scritto quasi tutto in TypeScript, con React e PostgreSQL, e fatto girare con Docker sul tuo server.",
    pictures: [
      "La libreria multimediale",
      "Una nota di revisione fissata su un fotogramma",
      "Il video editor e la sua timeline",
    ],
  },
  "demido-studio": {
    period: "Da giugno 2026 a oggi",
    summary: "Un harness AI open source che mette in riga i modelli piccoli.",
    brief: "Mette in riga le piccole AI",
    body: [
      "Un modello linguistico piccolo sta in una normale scheda grafica e tiene in casa quello che gli dici, ma lasciato a sé stesso sbaglia un sacco di cose. Demido è quello che gli serve intorno per essere utile.",
      "Quando gli ho chiesto di salutare in francese, il modello più piccolo che ho provato è andato a cercare che tempo faceva a Parigi. Costringere la sua risposta nella forma giusta non è servito a niente. Mettere “nessuno strumento” fra gli strumenti, invece, sì: in una prova con 26 richieste brevi è passato da 20 giuste a tutte e 26. Adesso quella domanda viene per prima, quando il modello non ha ancora scritto niente.",
      "Demido poi porta avanti i piani un compito alla volta, controlla e aggiusta quello che il modello scrive, e mette le regole nel codice dove un modello piccolo tirerebbe a indovinare. Su Linux i suoi programmi girano in una sandbox, e quello che ha cambiato nei tuoi file si può annullare.",
      "Funziona anche con Anthropic, Gemini, OpenRouter, Claude Code e OpenCode, con le tue chiavi e un limite che decidi tu.",
    ],
    standing: "Pre-alpha, ancora nessuna versione pubblicata",
    madeWith: "Scritto soprattutto in Rust, con TypeScript e React per l’interfaccia.",
    pictures: [
      "La pagina iniziale",
      "Il grafo della conoscenza",
      "Due viste affiancate, e il sistema delle skill",
      "Un agente che revisiona codice, al lavoro",
      "La finestra di analisi dei mercati",
      "L’elenco dei modelli",
      "L’editor degli agenti",
      "Un file JSON esplorato come grafo",
      "I dettagli di una fonte",
    ],
  },
  lispizzicusi: {
    period: "Da agosto 2026 a oggi",
    summary: "Il sito del gruppo folk in cui suono il tamburello.",
    brief: "Il sito del gruppo folk in cui suono",
    body: [
      "Il sito ha un compito solo: far chiamare il gruppo per i concerti in piazza. Per questo parla prima ai Comuni, e poi a matrimoni e serenate.",
      "Il tema e i suoi plugin sono scritti apposta per il gruppo, non assemblati in un page builder. La bacheca mostra solo quello che usano e si apre con una guida fatta per loro, così per cambiare una foto non serve uno sviluppatore.",
      "Il codice sta in un repository privato per questioni di licenze. Il sito, invece, è pubblico.",
    ],
    standing: "Online",
    madeWith: "Scritto in PHP e SCSS per WordPress.",
    pictures: [
      "La pagina iniziale",
      "Il logo del gruppo",
    ],
  },
  agrisense: {
    period: "Da febbraio 2026 a oggi",
    summary: "Una piattaforma IoT per l’agricoltura, sotto NDA fino al rilascio.",
    brief: "Una piattaforma per dispositivi in campo",
    body: [
      "Una piattaforma web per dispositivi IoT agricoli: gli agricoltori seguono e gestiscono le colture in tempo reale, su connessioni che spesso sono tutto fuorché affidabili.",
      "Dell’intero stack mi occupo io, dal database e dall’API fino all’interfaccia, e metto davanti a tutto la chiarezza e la stabilità in contesti rurali.",
    ],
    standing: "Sotto NDA fino al rilascio",
    madeWith: "Costruita con Next.js, React, Supabase e PostgreSQL.",
    pictures: [],
  },
  televault: {
    period: "Da marzo 2026 a oggi",
    summary: "Uno spazio cloud self-hosted, costruito su Telegram.",
    brief: "Il tuo spazio cloud, costruito su Telegram",
    body: [
      "Telegram conserva qualsiasi file gli mandi, ma non è mai stato pensato per ritrovarlo. TeleVault ci mette sopra le cartelle, la ricerca e un vero gestore di file, mentre a portare i byte ci pensano i server di Telegram.",
      "Parla direttamente con MTProto, divide i file grandi in blocchi, non salva due volte lo stesso file e mostra ogni trasferimento mentre avviene.",
    ],
    standing: "Versione 1.5, ancora in pieno sviluppo",
    madeWith: "Un’interfaccia React in TypeScript, su un backend in Python con FastAPI e PostgreSQL.",
    pictures: [],
  },
  peakplay: {
    period: "Da febbraio ad aprile 2026",
    summary: "Le cento canzoni più ascoltate al mondo, aggiornate ogni giorno.",
    brief: "Le cento canzoni più ascoltate, ogni giorno",
    body: [
      "Quello che il pianeta sta ascoltando davvero, in una classifica ricavata da milioni di stream e aggiornata ogni giorno.",
      "La classifica viene scaricata una volta al giorno e conservata, così la pagina si apre in fretta e ha qualcosa da mostrare anche quando la connessione non c’è. Le prime tre prendono i colori dalla propria copertina.",
    ],
    standing: "Finito",
    madeWith: "Scritto in TypeScript con React, sulle funzioni serverless di Vercel.",
    pictures: [
      "La copertina",
      "Il logo",
    ],
  },
  "breakout-schematics": {
    period: "Da marzo a maggio 2026",
    summary: "Un indicatore per TradingView che cerca pattern di breakout ad alta probabilità.",
    brief: "Un indicatore TradingView per pattern di breakout",
    body: [
      "Segue una sessione di consolidamento configurabile, alla chiusura fissa i livelli di riferimento e poi osserva ogni candela in cerca di pattern strutturati, con soglie precise in pip.",
      "Ogni famiglia di pattern gira come una macchina a stati indipendente: così la logica resta leggibile e i segnali restano onesti su timeframe e strumenti diversi.",
    ],
    standing: "Versione 5.0",
    madeWith: "Scritto in Pine Script.",
    pictures: [],
  },
};
