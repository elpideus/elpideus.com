"use client";

/**
 * The last screen: the name where the opening had it, and then everyone else.
 *
 * With room for it, everyone else stands on the side the stars had, and all of it can
 * be read at once. Without, it is one column under the name that scrolls when it is
 * asked to and never on its own. The things there are to do stand still below it. The film is over at this
 * point, so nothing here is in a hurry, but nobody has to wait for it either: the
 * way to write to Stefan is there two seconds after his name.
 */

import { useEffect, useRef, useState } from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { Button, ButtonLink, ButtonTone, InlineLink } from "@/components/ui/primitives";
import { followed } from "@/components/your-star/Portfolio";
import { askBirthYear } from "@/components/your-star/view";
import type { CreditEntry } from "@/lib/content/credits";
import { CREDITS_AT } from "@/lib/content/ending";
import { PROFILE } from "@/lib/content/profile";
import { curriculumPath, yourStarPath } from "@/lib/seo/routes";
import { useFinale } from "@/lib/state/finale";

import { useCopied } from "./useCopied";

function Entry({ entry }: { readonly entry: CreditEntry }) {
  return (
    <>
      <p className="credits-who">
        {entry.authorHref ? (
          <a href={entry.authorHref} target="_blank" rel="noreferrer" className="credits-author">
            {entry.author}
          </a>
        ) : (
          entry.author
        )}
      </p>
      {entry.title && entry.href && entry.licence ? (
        <p className="credits-what">
          <InlineLink href={entry.href}>{entry.title}</InlineLink>,{" "}
          <InlineLink href={entry.licence.href}>{entry.licence.name}</InlineLink>
          {entry.changes ? `, ${entry.changes}` : null}
        </p>
      ) : null}
    </>
  );
}

function CopyEmail() {
  const { contact, ending } = useCopy();
  const { copied, copy } = useCopied();
  /** No clipboard, no permission: the address itself, selected, one key away from copied. */
  const [spelled, setSpelled] = useState(false);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (spelled && label.current) window.getSelection()?.selectAllChildren(label.current);
  }, [spelled]);

  return (
    <Button onClick={async () => setSpelled(!(await copy(PROFILE.email)))} className="credits-copy">
      <span ref={label} aria-live="polite">
        {spelled ? PROFILE.email : copied ? contact.copied : ending.copyEmail}
      </span>
    </Button>
  );
}

export function Credits() {
  const { contact, credits, ending, language, profile, yourStar } = useCopy();
  return (
    <div className="credits">
      <div className="credits-scroll" data-native-scroll="" data-credits-scroll="">
        <div className="credits-title">
          <h2 className="opening-name" data-from={CREDITS_AT.name}>
            {profile.name.split(" ").map((word) => (
              <span key={word}>
                {word}
                <br />
              </span>
            ))}
          </h2>
          <p className="opening-role" data-from={CREDITS_AT.role}>
            {profile.role}
          </p>
        </div>
        <div className="credits-list">
          <h3 className="sr-only">{ending.credits}</h3>
          {credits.groups.map((group, i) => (
            <dl
              key={i}
              className="credits-group"
              data-from={(CREDITS_AT.groups + i * CREDITS_AT.groupStep).toFixed(1)}
            >
              {group.map((row, at) => (
                <div key={at} className="credits-row">
                  <dt>{row.role}</dt>
                  {row.entries.map((entry) => (
                    <dd key={entry.title ?? entry.author}>
                      <Entry entry={entry} />
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          ))}
        </div>
      </div>

      <div className="credits-actions" data-from={CREDITS_AT.actions}>
        <ButtonLink tone={ButtonTone.Solid} href={`mailto:${PROFILE.email}`} className="credits-write">
          {contact.title}
        </ButtonLink>
        <CopyEmail />
        <ButtonLink href={curriculumPath(language)} download className="credits-cv">
          {contact.curriculum}
        </ButtonLink>
        <button
          type="button"
          className="link type-ui credits-again"
          onClick={() => useFinale.getState().replay()}
        >
          <span>{ending.again}</span>
        </button>
        <a href={yourStarPath(language)} className="link credits-question" onClick={followed(askBirthYear)}>
          <span>{yourStar.question}</span>
        </a>
      </div>
    </div>
  );
}
