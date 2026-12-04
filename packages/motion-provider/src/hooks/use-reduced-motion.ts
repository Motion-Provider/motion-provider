"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

const getSnapshot = () =>
  typeof window !== "undefined" && !!window.matchMedia?.(query).matches;

const getServerSnapshot = () => false;

const subscribe = (listener: () => void) => {
  const media =
    typeof window !== "undefined" ? window.matchMedia?.(query) : undefined;
  media?.addEventListener("change", listener);
  return () => media?.removeEventListener("change", listener);
};

/**
 * Subscribe to changes in the user's `prefers-reduced-motion` setting.
 *
 * @returns `true` when the browser requests reduced motion. The server snapshot is `false`.
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
