"use client";

/** Introduces the star a page was opened on, which is all the camera is waiting for. */

import { useEffect } from "react";

import type { YourStar } from "@/lib/content/yourStars";

import { useYourStar } from "./view";

export function MeetStar({ star }: { readonly star: YourStar }) {
  useEffect(() => useYourStar.getState().meet(star), [star]);
  return null;
}
