"use client";

import { useEffect, useRef } from "react";

/** Expose the latest committed value to effects without resubscribing when it changes. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref;
}
