"use client";

/**
 * The language the site is speaking, and how it changes.
 *
 * A page arrives with one language in it. Choosing another one does not load another
 * page, because that would put the visitor back in front of a loading screen: the words
 * of the new one are fetched, everything on screen changes at once, and the address
 * becomes the one that page has in that language. From then on it is as if they had
 * arrived there.
 *
 * What is marked with `data-spoken` brightens into its new words, the way everything on
 * this site arrives. The rest just changes, because nobody is looking at it.
 *
 * `<html lang>` is kept true throughout. It is what a screen reader takes its voice from,
 * and what code outside React asks (`spokenLanguage`).
 */

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { composeCopy, type Copy } from "@/lib/content/copy";
import { moveAddress } from "@/lib/i18n/address";
import { rememberLanguage } from "@/lib/i18n/choice";
import { Language } from "@/lib/i18n/language";
import { canonicalPath } from "@/lib/seo/routes";

const LOAD: Readonly<Record<Language, () => Promise<Copy>>> = {
  [Language.English]: () => import("@/lib/content/en").then((it) => composeCopy(it.ENGLISH)),
  [Language.Italian]: () => import("@/lib/content/it").then((it) => composeCopy(it.ITALIAN)),
  [Language.Romanian]: () => import("@/lib/content/ro").then((it) => composeCopy(it.ROMANIAN)),
};

interface Speech {
  readonly copy: Copy;
  /** Settles once the words are on screen, or once it is clear that they will not be. */
  readonly speak: (language: Language) => Promise<void>;
}

const SpeechContext = createContext<Speech | null>(null);

function useSpeech(): Speech {
  const speech = useContext(SpeechContext);
  if (!speech) throw new Error("There is no language here: LanguageProvider is missing");
  return speech;
}

/** Everything the site says, in the language it is speaking. */
export function useCopy(): Copy {
  return useSpeech().copy;
}

/** Changes the language of the whole site. */
export function useSpeak(): Speech["speak"] {
  return useSpeech().speak;
}

const EXPOSE_MS = 520;

/** The new words come up out of the dark where the old ones stood. */
function exposeWords(): void {
  for (const element of document.querySelectorAll("[data-spoken]")) {
    element.animate([{ opacity: 0 }, {}], { duration: EXPOSE_MS, easing: "linear" });
  }
}

export interface LanguageProviderProps {
  /** The words the page arrived with. */
  readonly first: Copy;
  readonly children: ReactNode;
}

export function LanguageProvider({ first, children }: LanguageProviderProps) {
  const [copy, setCopy] = useState(first);
  /** The last language asked for. A slow one must not overtake it. */
  const wanted = useRef(first.language);

  const speak = useCallback(async (language: Language) => {
    wanted.current = language;
    rememberLanguage(language);
    let next: Copy;
    try {
      next = await LOAD[language]();
    } catch (error) {
      // Offline, or a new version was put online meanwhile. The page they asked for exists,
      // so they are taken to it the ordinary way.
      console.error("[language] could not be loaded:", error);
      const path = canonicalPath(window.location.pathname, language);
      if (path) window.location.assign(path);
      return;
    }
    if (wanted.current !== language) return;
    document.documentElement.lang = language;
    moveAddress(language);
    startTransition(() => setCopy(next));
  }, []);

  const shown = useRef(first);
  useLayoutEffect(() => {
    if (shown.current === copy) return;
    shown.current = copy;
    exposeWords();
  }, [copy]);

  const speech = useMemo(() => ({ copy, speak }), [copy, speak]);
  return <SpeechContext value={speech}>{children}</SpeechContext>;
}
