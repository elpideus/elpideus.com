"use client";

/**
 * What can be known about a device before anything is drawn.
 *
 * Only a starting point. Core counts and memory say little about a GPU, so the
 * map does not choose its resolution from this: it measures its own frames (see
 * `lib/three/governor.ts`). The 404 scene, which is one heavy shader and has no
 * such loop, still takes its tier from here.
 */

import { useEffect, useState } from "react";

/** Quality tiers for scenes that do not measure themselves. */
export enum EffectTier {
  /** Full stack of effects. */
  Rich = "rich",
  /** Bloom only, smaller kernel. */
  Lean = "lean",
}

export interface DeviceProfile {
  readonly tier: EffectTier;
  readonly dpr: readonly [number, number];
}

const DEFAULT_PROFILE: DeviceProfile = {
  tier: EffectTier.Rich,
  dpr: [1, 1.5],
};

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8;
    const weak = memory <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
    // Capabilities can only be read in the browser, and the first paint has to
    // happen before that is known, so this state update is the whole point.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (weak) setProfile({ tier: EffectTier.Lean, dpr: [1, 1] });
  }, []);

  return profile;
}
