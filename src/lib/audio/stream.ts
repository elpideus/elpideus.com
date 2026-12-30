/**
 * Long music, played from media elements instead of decoded into memory.
 *
 * Three and a half minutes of stereo decoded for Web Audio is eighty megabytes; a
 * media element keeps the compressed file and a few seconds around the playhead.
 * The price is that an element cannot loop without a gap, so a loop is two of
 * them taking turns: the next one starts while the last is still fading. The
 * files carry those fades themselves, cut to add up to a steady level, which is
 * why there is no gain automation here to get wrong.
 *
 * Volume is never set on the element. iOS ignores it, and a gain node does not.
 */

/** A few samples of nothing. Playing it inside a click is what lets iOS play the element later. */
const SILENCE =
  "data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA";

/** Seconds before it is needed that the next turn starts downloading. */
const PREPARE_AHEAD = 25;
/** Longest wait between looks at the playhead, so a stall cannot throw the timing off. */
const LONGEST_WAIT = 1;
const MOST_RETRIES = 3;

export class Voice {
  readonly element = new Audio();
  private readonly node: MediaElementAudioSourceNode;
  private src = "";
  private retries = 0;

  constructor(context: AudioContext, output: AudioNode) {
    this.element.preload = "none";
    this.element.setAttribute("playsinline", "");
    this.node = context.createMediaElementSource(this.element);
    this.node.connect(output);
    this.element.addEventListener("error", this.recover);
  }

  /** Call inside the visitor's click, for an element that will be needed later. */
  unlock(): void {
    this.element.src = SILENCE;
    void this.element.play().catch(() => undefined);
  }

  prepare(src: string): void {
    if (this.src === src) return;
    this.src = src;
    this.element.preload = "auto";
    this.element.src = src;
  }

  play(from?: number): void {
    if (from !== undefined && Math.abs(this.element.currentTime - from) > 0.02) {
      this.element.currentTime = from;
    }
    this.element.play().catch((error: unknown) => {
      // Being paused again before it began is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error(`${this.src} could not be played.`, error);
    });
  }

  get playing(): boolean {
    return this.src !== "" && !this.element.paused && !this.element.ended;
  }

  /** Seconds left, or infinity while the length is still unknown. */
  get remaining(): number {
    const { duration, currentTime } = this.element;
    return Number.isFinite(duration) ? duration - currentTime : Infinity;
  }

  dispose(): void {
    this.element.removeEventListener("error", this.recover);
    this.element.pause();
    this.element.removeAttribute("src");
    this.element.load();
    this.node.disconnect();
  }

  /** A dropped connection picks up where it stopped, a few times, then stays quiet. */
  private readonly recover = () => {
    if (this.src === "") return;
    console.error(`${this.src} stopped loading.`, this.element.error);
    if (this.retries >= MOST_RETRIES) return;
    this.retries += 1;
    const at = this.element.currentTime;
    window.setTimeout(() => {
      this.element.load();
      this.play(at);
    }, 1500 * this.retries);
  };
}

export class StreamLoop {
  private readonly voices: readonly [Voice, Voice];
  private turn = 0;
  private timer = 0;
  /** Voices that were sounding when the loop was paused. */
  private held: Voice[] = [];

  constructor(
    context: AudioContext,
    output: AudioNode,
    private readonly src: string,
    private readonly overlap: number,
  ) {
    this.voices = [new Voice(context, output), new Voice(context, output)];
  }

  /** Call inside the visitor's click. */
  start(): void {
    this.voices[1].unlock();
    this.current.prepare(this.src);
    this.current.play();
    this.watch();
  }

  pause(): void {
    window.clearTimeout(this.timer);
    this.held = this.voices.filter((voice) => voice.playing);
    for (const voice of this.held) voice.element.pause();
  }

  resume(): void {
    const voices = this.held.length > 0 ? this.held : [this.current];
    for (const voice of voices) voice.play();
    this.held = [];
    this.watch();
  }

  /** Back to the first note, for a piece that has been away and returns. */
  rewind(): void {
    for (const voice of this.voices) voice.element.pause();
    this.held = [];
    if (this.current.element.readyState > 0) this.current.element.currentTime = 0;
  }

  dispose(): void {
    window.clearTimeout(this.timer);
    for (const voice of this.voices) voice.dispose();
  }

  private get current(): Voice {
    return this.voices[this.turn];
  }

  private get next(): Voice {
    return this.voices[1 - this.turn];
  }

  private readonly watch = () => {
    window.clearTimeout(this.timer);
    const left = this.current.remaining - this.overlap;
    if (left <= 0.004) {
      this.next.prepare(this.src);
      this.next.play(0);
      this.turn = 1 - this.turn;
    } else if (left < PREPARE_AHEAD) this.next.prepare(this.src);

    const wait = Math.min(Math.max(this.current.remaining - this.overlap, 0.05), LONGEST_WAIT);
    this.timer = window.setTimeout(this.watch, wait * 1000);
  };
}
