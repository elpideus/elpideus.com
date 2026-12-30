"use client";

/**
 * Passions: four short chapters under four equal names. The two that have produced something
 * with a name of its own, a band and a book, carry that name under theirs, as large as a title.
 */

import { useCopy } from "@/components/language/LanguageProvider";
import { Heading } from "@/components/ui/Heading";
import { InlineLink } from "@/components/ui/primitives";

export function PassionsSection() {
  const { passions } = useCopy();
  return (
    <div className="@container">
      <div className="exposes space-y-14">
        {passions.map((passion) => (
          <article key={passion.kind} className="space-y-4">
            <Heading className="type-heading">{passion.title}</Heading>
            {passion.work ? (
              <p className="wide -ml-[0.05em] text-[clamp(2rem,9cqi,4rem)] leading-[0.98] font-light tracking-[-0.035em] text-balance">
                {passion.work}
              </p>
            ) : null}
            {passion.body.map((paragraph, i) => (
              <p key={i} className="type-prose">
                {paragraph}
              </p>
            ))}
            {passion.href ? (
              <p className="type-prose">
                <InlineLink href={passion.href}>{passion.hrefLabel}</InlineLink>
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
