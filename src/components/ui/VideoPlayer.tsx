"use client";

/**
 * The site's own YouTube player: the picture, a line to scrub along, and words.
 *
 * YouTube's embed insists on painting its own chrome (the big centre glyph, share,
 * watch later and the logo link) whenever the video is not actively running, and no
 * player parameter turns that off. Two rules keep it out of sight. The iframe never
 * receives pointer events, so hover chrome cannot be summoned, and the picture goes
 * dark in every moment that is not playing: before the first frame, while paused,
 * while scrubbing and for a beat after a seek, which is exactly when the embed shows
 * its overlay.
 *
 * If YouTube cannot be reached the poster stays and links there instead.
 */

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { useCopy } from "@/components/language/LanguageProvider";
import { InlineLink } from "@/components/ui/primitives";
import { CHANNEL } from "@/lib/content/studio";
import { PlaybackPhase, useYouTubePlayer } from "@/lib/hooks/useYouTubePlayer";

/** How long the controls stay up after the last sign of a pointer. */
const CONTROLS_IDLE_MS = 2500;
/** How long the picture stays dark after a seek, while the embed flashes its overlay. */
const SEEK_COVER_MS = 400;

/** What people expect the keys of a video to do. */
const SEEK_STEP_S = 5;
const SEEK_JUMP_S = 10;
const VOLUME_STEP = 5;

/** `m:ss`, or `h:mm:ss` past the hour. */
function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const pad = (value: number) => String(value).padStart(2, "0");
  const rest = pad(total % 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

function Word({
  onClick,
  pressed,
  children,
}: {
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className="link min-h-11">
      <span>{children}</span>
    </button>
  );
}

export function VideoPlayer({ videoId, title }: { videoId: string; title: string }) {
  const copy = useCopy().player;
  const [active, setActive] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [player, controls] = useYouTubePlayer(mount, videoId, active);
  const { playing, phase } = player;

  const [fullscreen, setFullscreen] = useState(false);
  const [resting, setResting] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const [covered, setCovered] = useState(false);
  const [dark, setDark] = useState(true);
  const restTimer = useRef(0);
  const coverTimer = useRef(0);

  // Buffering keeps whatever was there: a stall while playing should not drop a
  // curtain, and a stall while paused must not lift one.
  useEffect(() => {
    if (phase === PlaybackPhase.Buffering) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the external player, not derived state
    setDark(phase !== PlaybackPhase.Playing);
  }, [phase]);

  const restLater = useCallback(() => {
    window.clearTimeout(restTimer.current);
    restTimer.current = window.setTimeout(() => setResting(true), CONTROLS_IDLE_MS);
  }, []);

  const wake = useCallback(() => {
    setResting(false);
    restLater();
  }, [restLater]);

  // It can start or end without a pointer moving, so the countdown follows playback too.
  useEffect(() => {
    if (playing) restLater();
    return () => window.clearTimeout(restTimer.current);
  }, [playing, restLater]);

  useEffect(() => () => window.clearTimeout(coverTimer.current), []);

  // The button that was pressed is gone, and the keys of the video only work inside it.
  useEffect(() => {
    if (active) frame.current?.focus({ preventScroll: true });
  }, [active]);

  // Full screen earns the best picture the video has. In the page that bandwidth is wasted.
  useEffect(() => {
    const look = () => {
      const target = document.fullscreenElement;
      const ours = target !== null && frame.current !== null && frame.current.contains(target);
      setFullscreen(ours);
      controls.preferQuality(ours ? "hd1080" : "default");
    };
    document.addEventListener("fullscreenchange", look);
    return () => document.removeEventListener("fullscreenchange", look);
  }, [controls]);

  const cover = useCallback(() => {
    setCovered(true);
    window.clearTimeout(coverTimer.current);
    coverTimer.current = window.setTimeout(() => setCovered(false), SEEK_COVER_MS);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const change = document.fullscreenElement
      ? document.exitFullscreen()
      : frame.current?.requestFullscreen();
    change?.catch((error: unknown) => console.error("[video] full screen refused:", error));
  }, []);

  const jump = (seconds: number) => {
    controls.seekBy(seconds);
    cover();
  };

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!player.ready) return;
    // Sliders and buttons already know what arrows and space do to them.
    const onSlider = event.target instanceof HTMLInputElement;
    const onButton = event.target instanceof HTMLButtonElement;
    const actions: Record<string, (() => void) | undefined> = {
      " ": onButton ? undefined : controls.toggle,
      k: controls.toggle,
      ArrowLeft: onSlider ? undefined : () => jump(-SEEK_STEP_S),
      ArrowRight: onSlider ? undefined : () => jump(SEEK_STEP_S),
      j: () => jump(-SEEK_JUMP_S),
      l: () => jump(SEEK_JUMP_S),
      ArrowUp: onSlider ? undefined : () => controls.nudgeVolume(VOLUME_STEP),
      ArrowDown: onSlider ? undefined : () => controls.nudgeVolume(-VOLUME_STEP),
      m: controls.toggleMute,
      c: controls.toggleCaptions,
      f: toggleFullscreen,
    };
    const action = actions[event.key];
    if (!action) return;
    action();
    event.preventDefault();
    wake();
  }

  const share = player.duration > 0 ? player.currentTime / player.duration : 0;
  const position = scrub ?? share;
  const veiled = dark || covered || scrub !== null;
  const showControls = !resting || !playing || veiled;
  const failed = phase === PlaybackPhase.Error;
  const waiting = !failed && (phase === PlaybackPhase.Loading || phase === PlaybackPhase.Buffering);

  const poster = (
    <Image
      src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
      alt=""
      fill
      sizes="(min-width: 900px) 48vw, 100vw"
      className="object-cover"
    />
  );

  // A cover has lettering of its own, so the word and the title stand under it.
  if (!active) {
    return (
      <button type="button" onClick={() => setActive(true)} className="player player-start">
        <span className="player-picture">{poster}</span>
        <span className="player-caption">
          <span className="player-verb">{copy.play}</span> <span>{title}</span>
        </span>
      </button>
    );
  }

  return (
    <div
      ref={frame}
      tabIndex={-1}
      className="player"
      data-full={fullscreen}
      data-own-keys=""
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onPointerLeave={() => playing && setResting(true)}
    >
      <div className="player-picture">
        {failed ? (
          <>
            {poster}
            <p className="player-trouble">
              {copy.trouble} <InlineLink href={CHANNEL.featuredVideo.href}>{copy.watch}</InlineLink>
            </p>
          </>
        ) : (
          <>
            <div ref={mount} aria-hidden="true" className="player-embed" />
            <button
              type="button"
              tabIndex={-1}
              onClick={controls.toggle}
              onDoubleClick={toggleFullscreen}
              aria-label={playing ? copy.pause : copy.play}
              className="player-veil"
              data-lit={!veiled}
            >
              {player.ready ? null : poster}
              <span className="player-word" data-waiting={waiting}>
                {phase === PlaybackPhase.Ended ? copy.replay : copy.play}
              </span>
            </button>
          </>
        )}

        {player.ready && !failed ? (
          <div className="player-controls type-ui" data-shown={showControls}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.0005}
              value={position}
              aria-label={copy.seek}
              aria-valuetext={copy.time(clock(position * player.duration), clock(player.duration))}
              className="range w-full"
              style={{ "--at": position, "--loaded": player.loaded } as CSSProperties}
              onPointerDown={() => setScrub(share)}
              onPointerUp={() => {
                if (scrub !== null) controls.seek(scrub * player.duration);
                setScrub(null);
                cover();
              }}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (scrub !== null) {
                  setScrub(next);
                  return;
                }
                controls.seek(next * player.duration);
                cover();
              }}
            />
            <div className="flex flex-wrap items-center gap-x-5">
              <Word onClick={controls.toggle}>{playing ? copy.pause : copy.play}</Word>
              <span className="min-w-[6.5rem] text-muted">
                {copy.time(clock(position * player.duration), clock(player.duration))}
              </span>
              <Word onClick={controls.toggleMute}>
                {player.muted || player.volume === 0 ? copy.unmute : copy.mute}
              </Word>
              <input
                type="range"
                min={0}
                max={100}
                value={player.muted ? 0 : player.volume}
                aria-label={copy.volume}
                className="range w-20 @max-md:hidden"
                style={{ "--at": player.muted ? 0 : player.volume / 100, "--loaded": 0 } as CSSProperties}
                onChange={(event) => controls.setVolume(Number(event.target.value))}
              />
              <span className="ml-auto flex gap-x-5">
                <Word onClick={controls.toggleCaptions} pressed={player.captionsOn}>
                  {copy.captions}
                </Word>
                <Word onClick={toggleFullscreen}>
                  {fullscreen ? copy.leaveFullscreen : copy.fullscreen}
                </Word>
              </span>
            </div>
          </div>
        ) : null}
      </div>
      <p className="player-caption">{title}</p>
    </div>
  );
}
