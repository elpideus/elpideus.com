"use client";

/**
 * Contact: the end card. The address is the largest thing on it and copies itself,
 * for whoever would rather use their own mail than somebody's form.
 *
 * The form posts to an internal route so no third party script ever runs on the page.
 * Delivery failures are said plainly, because unlike passive data a message the
 * visitor typed must never disappear silently.
 *
 * The door to the ending is the last thing on it, after all of that.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from "react";

import { EndingInvitation } from "@/components/ending/EndingInvitation";
import { useCopy } from "@/components/language/LanguageProvider";
import { Button, ButtonLink, InlineLink, TextLink } from "@/components/ui/primitives";
import type { Copy } from "@/lib/content/copy";
import { SOCIALS } from "@/lib/content/links";
import { PROFILE } from "@/lib/content/profile";
import { curriculumPath } from "@/lib/seo/routes";

/** How long "Copied" stays before the button offers to do it again. */
const COPIED_MS = 2400;

/** What the route accepts, said here before it has to be said there. */
const LIMITS = { name: 120, email: 180, message: { least: 10, most: 4000 } } as const;

function CopyableEmail() {
  const { contact } = useCopy();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const address = useRef<HTMLAnchorElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // No clipboard, no permission: leave it selected, one key away from copied.
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a
        ref={address}
        href={`mailto:${PROFILE.email}`}
        className="link wide -ml-[0.05em] text-[clamp(1.5rem,7.1cqi,3.5rem)] @max-md/hand:min-h-11 @max-md/hand:text-[clamp(1.5rem,10.2cqi,3rem)] leading-[1.1] font-light tracking-[-0.035em]"
      >
        <span>{PROFILE.email}</span>
      </a>
      <Button onClick={copyAddress} className="min-w-[5.75rem]">
        <span aria-live="polite">{copied ? contact.copied : contact.copy}</span>
      </Button>
    </div>
  );
}

enum FormPhase {
  Idle = "idle",
  Sending = "sending",
  Sent = "sent",
  Failed = "failed",
}

enum FieldName {
  Name = "name",
  Email = "email",
  Message = "message",
}

/** What can be wrong with a field. What is said about it is up to the language. */
enum Problem {
  MissingName = "missingName",
  MissingEmail = "missingEmail",
  WrongEmail = "wrongEmail",
  ShortMessage = "shortMessage",
}

type Problems = Partial<Record<FieldName, Problem>>;

function read(data: FormData, field: string): string {
  return String(data.get(field) ?? "").trim();
}

/** The first thing wrong with each field. */
function problemsIn(form: HTMLFormElement): Problems {
  const data = new FormData(form);
  const problems: Problems = {};
  if (!read(data, FieldName.Name)) problems[FieldName.Name] = Problem.MissingName;
  const email = form.elements.namedItem(FieldName.Email);
  if (!read(data, FieldName.Email)) problems[FieldName.Email] = Problem.MissingEmail;
  else if (email instanceof HTMLInputElement && !email.validity.valid) {
    problems[FieldName.Email] = Problem.WrongEmail;
  }
  if (read(data, FieldName.Message).length < LIMITS.message.least) {
    problems[FieldName.Message] = Problem.ShortMessage;
  }
  return problems;
}

function Field({
  label,
  problem,
  children,
}: {
  label: string;
  problem?: string;
  children: (wiring: {
    readonly id: string;
    readonly "aria-invalid": boolean;
    readonly "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="type-ui block text-muted">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": problem !== undefined,
        "aria-describedby": problem ? `${id}-problem` : undefined,
      })}
      {problem ? (
        <p id={`${id}-problem`} className="mt-2 text-[0.9375rem] leading-snug">
          {problem}
        </p>
      ) : null}
    </div>
  );
}

function ContactForm({ words }: { readonly words: Copy["contact"]["form"] }) {
  const [phase, setPhase] = useState<FormPhase>(FormPhase.Idle);
  const [problems, setProblems] = useState<Problems>({});
  const done = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (phase === FormPhase.Sent) done.current?.focus({ preventScroll: true });
  }, [phase]);

  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === FormPhase.Sending) return;
    const form = event.currentTarget;
    const found = problemsIn(form);
    setProblems(found);
    const [first] = Object.keys(found);
    if (first) {
      const field = form.elements.namedItem(first);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    const data = new FormData(form);
    setPhase(FormPhase.Sending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: read(data, FieldName.Name),
          email: read(data, FieldName.Email),
          message: read(data, FieldName.Message),
          // Honeypot: real people never fill this in.
          company: read(data, "company"),
        }),
      });
      if (!response.ok) throw new Error(`contact route responded ${response.status}`);
      setPhase(FormPhase.Sent);
    } catch (error) {
      console.error("[contact] delivery failed:", error);
      setPhase(FormPhase.Failed);
    }
  }

  if (phase === FormPhase.Sent) {
    return (
      <p ref={done} tabIndex={-1} role="status" className="type-lead">
        {words.sent}
      </p>
    );
  }

  /** A problem goes away as soon as it is being fixed, not at the next attempt. */
  const settle = (field: FieldName) => () => {
    if (problems[field]) setProblems({ ...problems, [field]: undefined });
  };
  const said = (field: FieldName) => {
    const problem = problems[field];
    return problem && words[problem];
  };
  const shared = { className: "field", required: true } satisfies InputHTMLAttributes<HTMLElement>;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-x-6 gap-y-5 @md:grid-cols-2">
        <Field label={words.name} problem={said(FieldName.Name)}>
          {(wiring) => (
            <input
              {...wiring}
              {...shared}
              name={FieldName.Name}
              maxLength={LIMITS.name}
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              onInput={settle(FieldName.Name)}
            />
          )}
        </Field>
        <Field label={words.email} problem={said(FieldName.Email)}>
          {(wiring) => (
            <input
              {...wiring}
              {...shared}
              name={FieldName.Email}
              type="email"
              maxLength={LIMITS.email}
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              onInput={settle(FieldName.Email)}
            />
          )}
        </Field>
      </div>
      <Field label={words.message} problem={said(FieldName.Message)}>
        {(wiring) => (
          <textarea
            {...wiring}
            {...shared}
            name={FieldName.Message}
            rows={2}
            maxLength={LIMITS.message.most}
            className="field field-message"
            onInput={settle(FieldName.Message)}
          />
        )}
      </Field>

      {/* Honeypot, hidden from people and from assistive technology. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {/* Not `disabled`: that would take the focus away from whoever pressed it with a key. */}
        <Button type="submit" aria-disabled={phase === FormPhase.Sending} className="min-w-[9rem]">
          {phase === FormPhase.Sending ? words.sending : words.send}
        </Button>
        <p role="status" className="max-w-[44ch] text-[0.9375rem] leading-snug">
          {phase === FormPhase.Failed ? (
            <>
              {words.failed} <InlineLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</InlineLink>.
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}

/** The two pieces of music are free to use on the condition that this line is here. */
function MusicCredits() {
  const { contact, credits } = useCopy();
  return (
    <p className="text-[0.875rem] leading-relaxed text-muted">
      {contact.credits}.{" "}
      {credits.required.map((credit) => (
        <span key={credit.href}>
          {credit.role}: <InlineLink href={credit.href}>{credit.title}</InlineLink>{" "}
          {credits.by(credit.author)},{" "}
          <InlineLink href={credit.licence.href}>{credit.licence.name}</InlineLink>
          {credit.changes ? `, ${credit.changes}` : null}.{" "}
        </span>
      ))}
    </p>
  );
}

export interface ContactSectionProps {
  /** Offer the ending from here. Only for a build that can show it. */
  readonly ending?: boolean;
}

export function ContactSection({ ending = false }: ContactSectionProps) {
  const { contact, language } = useCopy();
  return (
    <div className="@container">
      <div className="exposes space-y-8">
        <CopyableEmail />
        <p className="type-prose">
          {contact.body.join(" ")} {contact.availability} {contact.promise}
        </p>
        <ContactForm words={contact.form} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {SOCIALS.map((social) =>
            social.href.startsWith("mailto:") ? null : (
              <TextLink key={social.label} href={social.href} className="min-h-11 text-[1.0625rem]">
                {social.label}
              </TextLink>
            ),
          )}
        </div>
        <div>
          <ButtonLink href={curriculumPath(language)} download>
            {contact.curriculum}
          </ButtonLink>
        </div>
        <MusicCredits />
        {ending ? <EndingInvitation /> : null}
      </div>
    </div>
  );
}
