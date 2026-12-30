"use client";

/**
 * The few things everything readable is built from: a button, a link that flies,
 * a link that leaves, and a link inside a sentence.
 *
 * Their looks are the classes in `globals.css` (`button`, `link`, `link-inline`),
 * next to the type classes. What lives here is behaviour: which side the light
 * comes in from, and flying to a star without giving up a real address.
 */

import clsx from "clsx";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import type { StarId } from "@/lib/graph/types";
import { starPath } from "@/lib/seo/routes";
import { TravelIntent, useJourney } from "@/lib/state/journey";
import { useMap } from "@/lib/state/map";

export enum ButtonTone {
  /** An outline that fills with light. */
  Outline = "outline",
  /** Lit already. There is one of these per screen: contact. */
  Solid = "solid",
}

/** The light enters where the pointer did, and leaves where it does. */
function lightFrom(event: PointerEvent<HTMLElement>): void {
  const box = event.currentTarget.getBoundingClientRect();
  const left = event.clientX < box.left + box.width / 2;
  event.currentTarget.style.setProperty("--from", left ? "0%" : "100%");
}

const exposure = { onPointerEnter: lightFrom, onPointerLeave: lightFrom } as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly tone?: ButtonTone;
}

export function Button({ tone = ButtonTone.Outline, className, ...rest }: ButtonProps) {
  return (
    <button type="button" data-tone={tone} className={clsx("button", className)} {...exposure} {...rest} />
  );
}

/** Every address that is not this site opens beside it, so the visit is not lost. */
const OUTBOUND = { target: "_blank", rel: "noreferrer" } as const;

function awayProps(href: string) {
  return href.startsWith("http") ? OUTBOUND : undefined;
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
  readonly tone?: ButtonTone;
}

export function ButtonLink({ href, tone = ButtonTone.Outline, className, ...rest }: ButtonLinkProps) {
  return (
    <a
      href={href}
      data-tone={tone}
      className={clsx("button", className)}
      {...awayProps(href)}
      {...exposure}
      {...rest}
    />
  );
}

function wantsNewTab(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

/** Flies to a star. Choosing the one already in view only puts the map away. */
export function flyTo(id: StarId, intent = TravelIntent.Pointer): void {
  const journey = useJourney.getState();
  if (journey.focus === id) useMap.getState().setOpen(false);
  else journey.focusStar(id, intent);
}

export interface StarLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  readonly to: StarId;
  /** Lights the star up in the sky while the link is under the pointer or in focus. */
  readonly lights?: boolean;
}

/** A real link to a scene that is followed by flying there. */
export function StarLink({ to, lights = false, onClick, ...rest }: StarLinkProps) {
  const { language } = useCopy();
  const light = (on: boolean) => {
    const journey = useJourney.getState();
    if (on) journey.setHovered(to);
    else if (journey.hovered === to) journey.setHovered(null);
  };
  const lighting = lights
    ? {
        onPointerEnter: () => light(true),
        onPointerLeave: () => light(false),
        onFocus: () => light(true),
        onBlur: () => light(false),
      }
    : undefined;

  return (
    <a
      href={starPath(to, language)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || wantsNewTab(event)) return;
        event.preventDefault();
        light(false);
        flyTo(to);
      }}
      {...lighting}
      {...rest}
    />
  );
}

/** The same, dressed as a button. */
export function StarButton({
  tone = ButtonTone.Outline,
  className,
  ...rest
}: StarLinkProps & { readonly tone?: ButtonTone }) {
  return (
    <StarLink data-tone={tone} className={clsx("button", className)} {...exposure} {...rest} />
  );
}

/** A word that goes somewhere. The underline is drawn when it is about to. */
export function TextLink({
  href,
  className,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { readonly href: string; readonly children: ReactNode }) {
  return (
    <a href={href} className={clsx("link", className)} {...awayProps(href)} {...rest}>
      <span data-spoken="">{children}</span>
    </a>
  );
}

/** Inside a sentence a link has to look like one before anyone touches it. */
export function InlineLink({
  href,
  className,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { readonly href: string }) {
  return <a href={href} className={clsx("link-inline", className)} {...awayProps(href)} {...rest} />;
}
