/**
 * The language somebody picked, kept in their own browser.
 *
 * It is used in one place only: whoever chose Italian and later opens the plain address
 * of the site gets the Italian page instead. An address that names a language is always
 * believed, so a link sent in Romanian opens in Romanian for everybody.
 *
 * Nobody is moved for the language of their browser. A search engine would only ever see
 * one of the three then, and a visitor would be corrected about something they never said.
 */

import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "./language";

const KEY = "elpideus:language";

export function rememberLanguage(language: Language): void {
  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    // Private windows may refuse. The choice holds for this visit either way.
  }
}

const OTHERS = LANGUAGES.map(({ id }) => id).filter((id) => id !== DEFAULT_LANGUAGE);

/**
 * Runs in the head, before anything is painted. The address of the other page is read off
 * this one, from the link that tells search engines about it, so there is no second list
 * of addresses to keep in step.
 *
 * A browser may go on reading this page until the other one answers, so it is hidden first:
 * nobody who chose Italian sees a moment of English.
 */
export const FOLLOW_CHOICE = `(function(){try{
var chosen=localStorage.getItem(${JSON.stringify(KEY)});
if(document.documentElement.lang!==${JSON.stringify(DEFAULT_LANGUAGE)}||${JSON.stringify(OTHERS)}.indexOf(chosen)<0)return;
var link=document.querySelector('link[rel="alternate"][hreflang="'+chosen+'"]');
if(!link)return;
document.documentElement.style.visibility="hidden";
location.replace(new URL(link.href).pathname+location.search+location.hash);
}catch(e){}})()`;
