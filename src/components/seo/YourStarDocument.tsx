/**
 * The readable twin of "Your star": what it says to whoever cannot be shown the sky it is
 * asked in. Without a star it is the question, with one it is the answer.
 */

import { PROFILE } from "@/lib/content/profile";
import { copyIn, pagesIn } from "@/lib/content/server";
import type { YourStar } from "@/lib/content/yourStars";
import { StarId } from "@/lib/graph/types";
import type { Language } from "@/lib/i18n/language";
import { starPath, yourStarPath } from "@/lib/seo/routes";
import { isNakedEye, risesOverOstuni, yearLightArrives, yearLightLeft } from "@/lib/yourStar";

import { ReadableTwin } from "./ReadableTwin";
import { Translations } from "./Translations";

function Question({ language }: { readonly language: Language }) {
  const { title, description, how } = pagesIn(language).yourStar;
  return (
    <>
      <h2>{title}</h2>
      <p>{description}</p>
      <p>{how}</p>
    </>
  );
}

function Answer({ star, language }: { readonly star: YourStar; readonly language: Language }) {
  const { nameOf, arrivalLine, sightLine, arrives } = copyIn(language).yourStar;
  return (
    <>
      <h2>{nameOf(star)}</h2>
      <p>{arrivalLine(star, yearLightLeft(star))}</p>
      <p>
        {sightLine(star, isNakedEye(star), risesOverOstuni(star))} {arrives(yearLightArrives(star))}
      </p>
      <p>
        <a href={yourStarPath(language)}>{pagesIn(language).yourStar.mention}</a>
      </p>
    </>
  );
}

export interface YourStarDocumentProps {
  readonly language: Language;
  readonly star?: YourStar;
}

export function YourStarDocument({ language, star }: YourStarDocumentProps) {
  return (
    <ReadableTwin>
      {star ? <Answer star={star} language={language} /> : <Question language={language} />}
      <p>
        <a href={starPath(StarId.Sirius, language)}>
          {PROFILE.name}, {copyIn(language).profile.role}
        </a>
      </p>
      <Translations language={language} pathIn={(each) => yourStarPath(each, star?.slug)} />
    </ReadableTwin>
  );
}
