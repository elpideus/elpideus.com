"use client";

/**
 * Loads the 404 only when there is one.
 *
 * Next.js ships the `not-found` boundary of the root layout with every page, so that it
 * is ready if the page turns out not to exist. Whatever that file imports directly is
 * then fetched by everyone: the black hole, its game and its stylesheet, on pages that
 * never show them. Behind a dynamic import all of it is a chunk of its own.
 */

import dynamic from "next/dynamic";

export const LostPage = dynamic(() => import("./LostView").then((module) => module.LostView));
