import { isController } from "../engine/controller.js";
import { observeInView } from "../engine/in-view.js";
import { bindScroll } from "../engine/scroll.js";
import type {
  AnimationController,
  AnimationHandle,
  ScrollOptions,
} from "../engine/types.js";
import type { ControllerInput } from "../types.js";

/** Bind scrolling until the controller issues a command, then release the scroll subscription. */
export function bindControlledScroll(
  target: HTMLElement | SVGElement,
  handle: Pick<AnimationHandle, "seek">,
  options: ScrollOptions,
  controls?: AnimationController,
): () => void {
  if (!controls) return bindScroll(target, handle, options);
  if (controls.getSnapshot() !== undefined) return () => {};

  const stopScroll = bindScroll(target, handle, options);
  let unsubscribe: (() => void) | undefined;
  const dispose = () => {
    stopScroll();
    unsubscribe?.();
    unsubscribe = undefined;
  };
  const handoff = () => {
    if (controls.getSnapshot() !== undefined) dispose();
  };
  try {
    unsubscribe = controls.subscribe(handoff);
    handoff();
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}

/** Register a group of effects with shared controls and install the matching declarative playback driver. */
export function bindPlayback(
  target: HTMLElement,
  handles: readonly AnimationHandle[],
  input?: ControllerInput,
  manual = false,
): () => void {
  const imperativeController = isController(input),
    props = imperativeController ? undefined : input,
    controls = imperativeController ? input : props?.controls;

  const cleanups: (() => void)[] = [];

  const owns = () => controls?.getSnapshot() !== undefined;

  const drive = (visible: boolean) => {
    if (owns()) return;
    for (const h of handles) {
      if (props?.isAnimationStopped) h.finish();
      else if (visible) void (props?.reverse ? h.reverse() : h.play());
      else if (h.playState !== "paused")
        void (props?.reverse ? h.play() : h.reverse());
    }
  };

  const dispose = () => {
    for (const cleanup of cleanups) cleanup();
  };

  try {
    for (const handle of handles)
      cleanups.push(controls?.register(handle) ?? (() => {}));

    if (!imperativeController && !owns()) {
      if (props?.isAnimationStopped) drive(true);
      else if (props?.scroll)
        cleanups.push(
          bindControlledScroll(
            target,
            {
              seek: (progress) => {
                for (const handle of handles) handle.seek(progress);
              },
            },
            props.scroll,
            controls,
          ),
        );
      else if (!manual) {
        if (props?.trigger !== undefined) drive(props.trigger);
        else cleanups.push(observeInView(target, drive, props?.configView));
      }
    }
  } catch (error) {
    dispose();
    throw error;
  }

  return dispose;
}
