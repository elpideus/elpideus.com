"use client";

/**
 * Headings inside a scene.
 *
 * On the desktop a scene is a page and its title is the heading of that page. On a phone
 * all nine stand under each other on one page, whose heading is the name at the top, so a
 * title is one level lower there and so is everything under it. The bodies of the scenes
 * are the same in both and only know how far below the title they are.
 */

import { createContext, useContext, type HTMLAttributes } from "react";

type Level = 1 | 2;
type Tag = "h1" | "h2" | "h3" | "h4";

/** The level of the title of the scene. */
export const TitleLevel = createContext<Level>(1);

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** How many levels under the title. The title itself is none. */
  readonly below?: 0 | 1 | 2;
}

export function Heading({ below = 1, ...rest }: HeadingProps) {
  const Element = `h${useContext(TitleLevel) + below}` as Tag;
  return <Element {...rest} />;
}
