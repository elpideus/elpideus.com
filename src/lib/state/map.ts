"use client";

/**
 * The map: the camera pulled back until the whole constellation is one object.
 *
 * Opening it is a move of the same camera through the same sky, not a second
 * screen, so all this holds is the intent. Choosing any star closes it: the rig
 * sees the map gone and a new focus in the same instant and answers both with
 * one dive. Choosing the star the visitor came from changes no focus, so that
 * one has to close the map itself with `setOpen(false)`.
 */

import { create } from "zustand";

import { useJourney } from "@/lib/state/journey";

interface MapState {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

export const useMap = create<MapState>((set, get) => ({
  open: false,
  setOpen(open) {
    if (get().open !== open) set({ open });
  },
  toggle() {
    set({ open: !get().open });
  },
}));

useJourney.subscribe((state, previous) => {
  if (state.focus !== previous.focus) useMap.getState().setOpen(false);
});

/**
 * How far the camera has got, 0 on a star to 1 with the map in view. Written by
 * the rig on every frame before the anchors are flushed, for labels that expose
 * with the pull back instead of on a timer of their own.
 */
export const mapView = { blend: 0 };
