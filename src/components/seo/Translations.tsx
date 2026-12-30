/** The same page in the other languages, as links a crawler can follow. */

import { pagesIn } from "@/lib/content/server";
import { LANGUAGES, type Language } from "@/lib/i18n/language";

export interface TranslationsProps {
  readonly language: Language;
  /** Where this page is in a language. */
  readonly pathIn: (language: Language) => string;
}

export function Translations({ language, pathIn }: TranslationsProps) {
  const { languages } = pagesIn(language).labels;
  return (
    <nav aria-label={languages}>
      <h3>{languages}</h3>
      <ul>
        {LANGUAGES.filter(({ id }) => id !== language).map(({ id, name }) => (
          <li key={id}>
            <a href={pathIn(id)} hrefLang={id} lang={id}>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
