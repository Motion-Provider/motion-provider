import { finite, invariant } from "./errors.js";
import type {
  AnimationController,
  AnimationHandle,
  AnimationResult,
  ControlAction,
} from "./types.js";

/** Create a command store that remembers playback state for effects registered later. Each effect owner manages its own cleanup. */
export function createController(): AnimationController {
  const handles = new Set<AnimationHandle>();
  const listeners = new Set<() => void>();

  let action: ControlAction | undefined;
  let seekPosition: number | undefined;

  const notify = (next: ControlAction, position?: number) => {
    seekPosition = position;
    action = next;
    for (const listener of listeners) listener();
  };

  const command = (next: ControlAction) => {
    notify(next, next === "pause" ? seekPosition : undefined);
    return [...handles].map((handle) => handle[next]());
  };

  const controller: AnimationController = {
    register(handle) {
      handles.add(handle);

      try {
        if (seekPosition !== undefined && handle.totalDuration !== Infinity)
          handle.seek(seekPosition);
        else if (action) void handle[action]();
      } catch (error) {
        handles.delete(handle);
        throw error;
      }

      return () => {
        handles.delete(handle);
      };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => action,
    play: () => Promise.all(command("play") as Promise<AnimationResult>[]),
    reverse: () => {
      notify("reverse");
      const group = [...handles];
      // Completed short effects hold at the group time before their backwards interval.
      const elapsed = Math.max(0, ...group.map((h) => h.currentTime ?? 0));
      const from =
        elapsed ||
        Math.max(
          0,
          ...group.map((h) =>
            Number.isFinite(h.totalDuration)
              ? h.totalDuration
              : (h.duration ?? 0),
          ),
        );
      return Promise.all(group.map((h) => h.reverse(from)));
    },
    pause: () => {
      command("pause");
    },
    finish: () => {
      command("finish");
    },
    reset: () => {
      command("reset");
    },
    cancel: () => {
      command("cancel");
    },
    seek(progress) {
      finite(progress, "progress");
      for (const handle of handles)
        invariant(
          handle.totalDuration !== Infinity,
          "INFINITE_SEEK",
          "Normalized seeking requires finite iterations.",
        );
      const position = Math.max(0, Math.min(1, progress));
      notify("pause", position);
      for (const handle of handles) handle.seek(position);
    },
    setPlaybackRate(rate) {
      finite(rate, "playbackRate");
      for (const handle of handles) handle.setPlaybackRate(rate);
    },
    get size() {
      return handles.size;
    },
    onReverse: () =>
      action === "reverse" ? controller.play() : controller.reverse(),
    onStop: () => controller.finish(),
    get control() {
      return controller;
    },
  };
  return controller;
}

export function isController(value: unknown): value is AnimationController {
  return (
    !!value && typeof (value as AnimationController).register === "function"
  );
}
