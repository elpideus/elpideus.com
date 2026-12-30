"use client";

/** Journal: nothing yet, said plainly, and a way to hear about the first one. */

import { useCopy } from "@/components/language/LanguageProvider";
import { InlineLink } from "@/components/ui/primitives";
import { PROFILE } from "@/lib/content/profile";

export function JournalSection() {
  const { journal } = useCopy();
  return (
    <div className="exposes space-y-6">
      <p className="type-lead">{journal.line}</p>
      {journal.body.map((paragraph, i) => (
        <p key={i} className="type-prose">
          {paragraph}
        </p>
      ))}
      <p className="type-prose">
        {journal.invitation}{" "}
        <InlineLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</InlineLink>
      </p>
    </div>
  );
}
