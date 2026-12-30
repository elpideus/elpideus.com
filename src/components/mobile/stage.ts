"use client";

/**
 * What is on the page: the nine scenes in one column, or one project in their place.
 *
 * Written by the scroll engine and by nobody else. It changes a few times in a visit,
 * so this half may go through React.
 */

import { create } from "zustand";

import type { StarId } from "@/lib/graph/types";

export enum Words {
  /** To be read. */
  Lit = "lit",
  /** Out of the way of a flight, the map or the ending. */
  Dark = "dark",
}

interface StageState {
  /** The project shown in place of the column, if one is. */
  readonly project: StarId | null;
  readonly words: Words;
}

export const useStage = create<StageState>(() => ({ project: null, words: Words.Lit }));
