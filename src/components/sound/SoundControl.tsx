"use client";

/**
 * The sound control: the way in, then a volume slider.
 *
 * While the eclipse is up it is the button that opens the site, with sound or
 * without, because the click that does the one is what makes the other possible.
 *
 * There is one of these for the whole visit. It is part of the first paint, under
 * the name, and it moves itself to the bottom right corner when the eclipse
 * breaks, taking its state with it: a visitor who has just found the slider does
 * not lose it because the page moved on.
 *
 * Only choices go through React. The bars are written straight to the elements,
 * once per frame, and only while there is something to hear.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import "@/styles/sound.css";

import { useCopy } from "@/components/language/LanguageProvider";
import { enter } from "@/components/opening/enter";
import { turnSoundOff, turnSoundOn } from "@/lib/audio/controls";
import { directSound } from "@/lib/audio/director";
import { BANDS } from "@/lib/audio/meter";
import { FAINTEST_VOLUME, SoundStatus, useSound } from "@/lib/audio/store";
import { useOpening } from "@/lib/state/opening";

import { useMeter } from "./useMeter";
import { Place, inHand, usePlace } from "./usePlace";

/** How long the invitation beats before it settles down to a breath. */
const CALM_AFTER_MS = 20_000;
/** The slider goes back in this long after it was last needed. */
const IDLE_MS = 2600;
const FIRST_IDLE_MS = 4200;
/** A press this long on a touch screen takes hold of the level. */
const HOLD_MS = 320;
/** Volume per pixel dragged after a hold. */
const SCRUB = 0.7;
const WHEEL_STEP = 4;
const KEY_STEP = 5;
const PAGE_STEP = 20;
const LOOK_EVERY_MS = 150;
const SETTLED_MS = 400;

interface Hold {
  readonly timer: number;
  readonly x: number;
  readonly volume: number;
  scrubbing: boolean;
}

export function SoundControl() {
  const { enter: door, sound } = useCopy();
  const status = useSound((state) => state.status);
  const volume = useSound((state) => state.volume);
  const met = useSound((state) => state.met);
  const silentBefore = useSound((state) => state.silentBefore);
  const setVolume = useSound((state) => state.setVolume);

  const root = useRef<HTMLDivElement>(null);
  const place = usePlace(root);
  const moving = place === Place.Leaving || place === Place.Travelling;
  const [open, setOpen] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [calm, setCalm] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  /** When the slider may go back in, unless it is still in use by then. */
  const until = useRef(0);
  const hold = useRef<Hold | null>(null);
  const lastAudible = useRef(volume);

  const on = status === SoundStatus.On;
  const inviting = status === SoundStatus.Waiting || (status === SoundStatus.Off && !met);
  const asked = useOpening((state) => state.asked);
  /** Still at the door. */
  const outside = place === Place.Opening && !asked;
  const { bars, swell } = useMeter(on);

  useEffect(() => directSound(), []);

  useEffect(() => {
    if (!inviting || outside) return;
    const timer = window.setTimeout(() => setCalm(true), CALM_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [inviting, outside]);

  // What unmuting goes back to: the last level somebody settled on, not the last one
  // the slider passed on its way down to nothing.
  useEffect(() => {
    if (volume < FAINTEST_VOLUME) return;
    const timer = window.setTimeout(() => (lastAudible.current = volume), SETTLED_MS);
    return () => window.clearTimeout(timer);
  }, [volume]);

  useEffect(() => {
    // Folded up on the way to the corner, and open again on arrival.
    if (!open || moving) return;
    const timer = window.setInterval(() => {
      if (performance.now() < until.current) return;
      const focused = root.current?.querySelector(":focus-visible");
      if (inHand(root.current) || focused || hold.current?.scrubbing) return;
      setOpen(false);
    }, LOOK_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [open, moving]);

  const linger = useCallback((ms: number) => {
    until.current = performance.now() + ms;
  }, []);

  const show = useCallback(
    (ms = IDLE_MS) => {
      setOpen(true);
      linger(ms);
    },
    [linger],
  );

  const change = useCallback(
    (next: number) => {
      setVolume(next);
      show();
    },
    [setVolume, show],
  );

  // Turning a wheel over the control turns the volume. React listens passively, and
  // this has to stop the event before the map takes it for a flight.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (useSound.getState().status !== SoundStatus.On) return;
      event.preventDefault();
      event.stopPropagation();
      const step = Math.min(Math.abs(event.deltaY) / 25, 1) * WHEEL_STEP;
      change(useSound.getState().volume - Math.sign(event.deltaY) * Math.max(step, 1));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [change]);

  const comeIn = (withSound: boolean) => {
    enter(withSound);
    if (useSound.getState().status === SoundStatus.On) show(FIRST_IDLE_MS);
  };

  const toggle = () => {
    if (outside) {
      comeIn(!silentBefore);
      return;
    }
    if (!on) {
      turnSoundOn();
      if (useSound.getState().status === SoundStatus.On) show(FIRST_IDLE_MS);
      return;
    }
    if (volume === 0) {
      change(lastAudible.current);
      return;
    }
    turnSoundOff();
    setOpen(false);
  };

  const onPointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType === "touch") return;
    setHinting(true);
    if (on) show();
  };

  const onPointerLeave = () => {
    setHinting(false);
    linger(900);
  };

  const onFocus = (event: FocusEvent) => {
    if (!event.target.matches(":focus-visible")) return;
    setHinting(true);
    if (on) show();
  };

  const onBlur = (event: FocusEvent) => {
    if (root.current?.contains(event.relatedTarget)) return;
    setHinting(false);
    linger(300);
  };

  const onPress = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" || !on) return;
    const button = event.currentTarget;
    const { pointerId, clientX } = event;
    const timer = window.setTimeout(() => {
      if (!hold.current) return;
      hold.current.scrubbing = true;
      setScrubbing(true);
      button.setPointerCapture(pointerId);
      show();
    }, HOLD_MS);
    hold.current = { timer, x: clientX, volume, scrubbing: false };
  };

  const onDrag = (event: ReactPointerEvent) => {
    if (hold.current?.scrubbing) change(hold.current.volume + (event.clientX - hold.current.x) * SCRUB);
  };

  const onRelease = () => {
    if (!hold.current) return;
    window.clearTimeout(hold.current.timer);
    if (hold.current.scrubbing) {
      setScrubbing(false);
      linger(IDLE_MS);
      // The click that follows belongs to the drag, not to the button.
      window.setTimeout(() => (hold.current = null), 0);
    } else hold.current = null;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowUp: KEY_STEP,
      ArrowRight: KEY_STEP,
      ArrowDown: -KEY_STEP,
      ArrowLeft: -KEY_STEP,
      PageUp: PAGE_STEP,
      PageDown: -PAGE_STEP,
    };
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    change(volume + step);
  };

  const unavailable = status === SoundStatus.Unavailable;
  const way = silentBefore ? door.silent : door.withSound;
  const label = outside ? way : on ? sound.turnOff : sound.turnOn;
  const later = unavailable ? sound.failed : sound.turnOn;
  const words = place === Place.Docked ? later : way;
  const showWords = outside || (!on && ((inviting && !calm) || hinting));

  return (
    <div
      ref={root}
      className="sound"
      data-sound-control=""
      data-place={place}
      data-moving={moving}
      data-outside={outside}
      data-inviting={inviting || outside}
      data-calm={calm}
      data-muted={(!on && !inviting) || (on && volume === 0)}
      data-met={met}
      data-hinting={hinting}
      data-open={open && on && !moving}
      data-words={showWords}
      data-scrubbing={scrubbing}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div className="sound-across">
        <div className="sound-down">
          <button
            type="button"
            className="sound-button"
            aria-label={unavailable && !outside ? sound.failed : label}
            aria-disabled={unavailable && !outside}
            onClick={() => {
              if (!hold.current?.scrubbing) toggle();
            }}
            onPointerDown={onPress}
            onPointerMove={onDrag}
            onPointerUp={onRelease}
            onPointerCancel={onRelease}
            onContextMenu={(event) => event.preventDefault()}
          >
            <span className="sound-pulse" />
            <span className="sound-pulse" />
            <span className="sound-swell" ref={swell} />
            <span className="sound-ring" />
            <span className="sound-bars" ref={bars}>
              {Array.from({ length: BANDS }, (_, i) => (
                <span className="sound-bar" key={i} />
              ))}
            </span>
            <span className="sound-slash" />
            <span className="sound-words" aria-hidden="true" data-spoken="">
              {words}
            </span>
          </button>

          {outside ? (
            <div className="sound-instead">
              {/* Takes up the room of the words beside the ring, whatever they say. */}
              <span className="sound-instead-space" aria-hidden="true">
                {words}
              </span>
              <button type="button" data-spoken="" onClick={() => comeIn(silentBefore)}>
                {silentBefore ? door.insteadWithSound : door.insteadSilent}
              </button>
            </div>
          ) : null}

          <div className="sound-level">
            <span className="sound-number" aria-hidden="true">
              {volume}
            </span>
            <input
              className="sound-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              aria-label={sound.volume}
              aria-valuetext={sound.level(volume)}
              style={{ "--level": volume / 100 } as CSSProperties}
              onChange={(event: ChangeEvent<HTMLInputElement>) => change(event.target.valueAsNumber)}
              onKeyDown={onKeyDown}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
