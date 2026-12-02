/** A CSS value supported by the browser or a number interpreted by the property or transform alias. */
export type MotionValue = string | number;
/**
 * CSS properties or transform aliases mapped to values or keyframes.
 * Numeric `x` and `y` values use pixels and numeric rotation angles use degrees.
 * An explicit `transform` takes precedence over composed transform aliases.
 */
export type MotionState = Readonly<
  Record<string, MotionValue | readonly MotionValue[]>
>;
/** A CSS easing string, a supported easing alias, or cubic Bézier control points `[x1, y1, x2, y2]`. */
export type Easing = string | readonly [number, number, number, number];
/** Called when playback encounters a runtime error. */
export type ErrorHandler = (error: Error) => void;
/** Last playback command recorded by an {@link AnimationController}. Seeking records `pause`. */
export type ControlAction =
  | "play"
  | "reverse"
  | "pause"
  | "finish"
  | "reset"
  | "cancel";

/** Describes the states of an animation independently of its timing and playback driver. */
export interface AnimationModule {
  /** Starting styles for scalar destinations. An array here contributes its first value. */
  readonly initial: MotionState;
  /** Destination styles. An array supplies the entire evenly spaced track and takes precedence over `initial` for that property. */
  readonly animate: MotionState;
}

/** Timing for one effect. Duration and delays are expressed in seconds. */
export interface Timing {
  /** Length of one iteration. Defaults to `1` second and accepts `0`. */
  duration?: number;
  /** Time before playback starts. Defaults to `0`. Negative values start the effect partway through. */
  delay?: number;
  /** Time added to the end of playback. Defaults to `0`. Negative values can trim the effect. */
  endDelay?: number;
  /** Progress curve. Defaults to `ease-in-out` when neither spelling is supplied. */
  easing?: Easing;
  /** Alias for `easing`. The `easing` property takes precedence when both are supplied. */
  ease?: Easing;
  /** Number of iterations. Defaults to `1`. Use `Infinity` for continuous playback. */
  iterations?: number;
  /** Direction of individual iterations. Defaults to `normal`. */
  direction?: PlaybackDirection;
  /** Whether keyframe styles apply outside the active interval. Defaults to `both`. */
  fill?: FillMode;
}

/** Outcome of a playback run or controller command for one animation. */
export interface AnimationResult {
  /** `finished` when the run completes or `cancelled` when it is interrupted. */
  status: "finished" | "cancelled";
}

/** Playback and cleanup for one managed effect, which may contain several native animation tracks. */
export interface AnimationHandle {
  /** Promise for the current run. It resolves on completion and cancellation. */
  readonly finished: Promise<AnimationResult>;
  /** Current playback state, using the browser's animation state names. */
  readonly playState: AnimationPlayState;
  /** Length of a single iteration in seconds. */
  readonly duration: number;
  /** Current position on the effect timeline, in seconds. */
  readonly currentTime: number;
  /** Timeline length in seconds, including the delays and all iterations. */
  readonly totalDuration: number;
  /** Play forward and return the outcome of the run. */
  play(): Promise<AnimationResult>;
  /** Play backwards. An optional starting time is expressed in seconds. */
  reverse(fromTime?: number): Promise<AnimationResult>;
  /** Hold playback at the current time. */
  pause(): void;
  /** Complete playback immediately. */
  finish(): void;
  /** Cancel playback and restore the affected inline styles. */
  cancel(): void;
  /** Cancel the current run and pause at the start of the effect. */
  reset(): void;
  /** Pause at a fraction of the finite timeline. Values are clamped to `[0, 1]`. */
  seek(progress: number): void;
  /** Set playback speed and direction. Negative rates run backwards. */
  setPlaybackRate(rate: number): void;
  /** Release effects and listeners and restore inline styles. Safe to call more than once. */
  dispose(): void;
}

/** Settings used to create a DOM animation. */
export interface AnimateOptions extends Timing {
  /** Begin playback immediately unless set to `false`. */
  autoplay?: boolean;
  /** Follow the user's preference (`user`), always reduce motion, or never reduce motion. */
  reducedMotion?: "user" | "always" | "never";
  /** Receives runtime errors when native playback cannot run. */
  onError?: ErrorHandler;
  /** Receives the result when a run finishes or is cancelled before disposal. */
  onFinish?: (result: AnimationResult) => void;
}

/** Visibility threshold and root for intersection-driven playback. */
export interface ViewOptions {
  /** Visible fraction from `0` to `1`, or `some` or `all`. Defaults to `0.5`. */
  amount?: number | "some" | "all";
  /** Stop observing after the first visible entry. Defaults to `true`. */
  once?: boolean;
  /** Intersection observer root margin. Defaults to `0px`. */
  margin?: string;
  /** Intersection root. Use `null` or omit it to observe against the viewport. */
  root?: Element | null;
}

/** Map scroll position to progress between two points on a finite animation timeline. */
export interface ScrollOptions {
  /** Scrolling element. Defaults to the document's scrolling element. */
  source?: Element | null;
  /** Element measured for view progress. Defaults to the animated element. */
  target?: Element | null;
  /** Scroll axis. Defaults to vertical (`y`). */
  axis?: "x" | "y";
  /** Track an element crossing the viewport (`view`, the default) or the scroll source's range (`document`). */
  mode?: "view" | "document";
  /** Source progress corresponding to the start of the effect. Defaults to `0`. */
  start?: number;
  /** Source progress corresponding to the end of the effect. Defaults to `1` and must exceed `start`. */
  end?: number;
}

/** Coordinate playback across registered effects without requiring a React render. */
export interface AnimationController {
  /** Attach an effect, apply the current controller state, and return a function that unregisters it. */
  register(handle: AnimationHandle): () => void;
  /** Observe command changes and return a function that unsubscribes. */
  subscribe(listener: () => void): () => void;
  /** Read the last command, or `undefined` before the controller receives one. */
  getSnapshot(): ControlAction | undefined;
  /** Play all registered effects forward and await their results. */
  play(): Promise<AnimationResult[]>;
  /** Reverse all registered effects from a shared timeline position and await their results. */
  reverse(): Promise<AnimationResult[]>;
  /** Pause all registered effects at their current positions. */
  pause(): void;
  /** Complete all registered effects immediately. */
  finish(): void;
  /** Pause all registered effects at their starting positions. */
  reset(): void;
  /** Cancel all registered effects and restore their affected inline styles. */
  cancel(): void;
  /** Seek all registered effects to the same normalized position. Requires finite timelines. */
  seek(progress: number): void;
  /** Apply a playback rate to the currently registered effects. */
  setPlaybackRate(rate: number): void;
  /** Number of effects currently registered with this controller. */
  readonly size: number;
  /** Toggle between reversing and playing forward. */
  readonly onReverse: () => Promise<AnimationResult[]>;
  /** Convenience callback that finishes the registered effects. */
  readonly onStop: () => void;
  /** This controller, exposed for callers that destructure the control callbacks. */
  readonly control: AnimationController;
}
