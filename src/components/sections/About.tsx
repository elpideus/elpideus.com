"use client";

/**
 * About: a letter. Paragraphs set to be read, then the principles as a run of
 * statements that each finish their own thought.
 */

import { useCopy } from "@/components/language/LanguageProvider";
import { Heading } from "@/components/ui/Heading";
import { useToday } from "@/lib/hooks/useToday";

export function AboutSection() {
  const { letterOf, profile } = useCopy();
  const { opening, principlesTitle, closing } = letterOf(useToday());
  return (
    <div className="exposes space-y-6">
      {opening.map((paragraph, i) => (
        <p key={i} className="type-lead max-w-[34em]">
          {paragraph}
        </p>
      ))}

      <section className="pt-8" aria-label={principlesTitle}>
        <Heading className="type-heading mb-6">{principlesTitle}</Heading>
        <dl className="max-w-[62ch] space-y-5 text-[1.0625rem] leading-[1.55]">
          {profile.principles.map((principle, i) => (
            <div key={i}>
              <dt className="inline font-medium">{principle.title}. </dt>
              <dd className="inline text-muted">{principle.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-6 pt-8">
        {closing.map((paragraph, i) => (
          <p key={i} className="type-lead max-w-[34em]">
            {paragraph}
          </p>
        ))}
      </section>
    </div>
  );
}
