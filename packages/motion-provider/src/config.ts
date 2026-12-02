import { invariant } from "./engine/errors.js";

/** A registry of named motion phases, owned by the caller. */
export type MotionConfig = Record<string, MotionPhase>;

import type {
  MotionChainProps,
  MotionContainerProps,
  MotionImageProps,
  MotionLinkProps,
  MotionTextProps,
} from "./types.js";

/** Maps each registry component name to the props it accepts in a phase. */
export type MotionComponentPropsMap = {
  MotionContainer: MotionContainerProps;
  MotionChain: Omit<MotionChainProps, "children">;
  MotionText: Omit<MotionTextProps, "children">;
  MotionImage: Omit<MotionImageProps, "config"> & {
    config: Omit<MotionImageProps["config"], "img"> & {
      img?: string;
    };
  };
  MotionLink: MotionLinkProps;
};

/** A component name paired with its matching props. JSX supplies children separately. */
export type MotionPhase = {
  [K in keyof MotionComponentPropsMap]: {
    type: K;
    props: Omit<MotionComponentPropsMap[K], "children">;
  };
}[keyof MotionComponentPropsMap];

/**
 * Define a typed animation registry for use in React Server Components or client code.
 *
 * @param config - Named phases with a component type and its props.
 * @returns The same object, with its literal keys and the props of each phase preserved.
 * @see {@link createMotionRegistry} for a lookup function bound to the config.
 * @example
 * ```ts
 * const config = createMotionConfig({
 *   heading: { type: "MotionText", props: { animation: { mode: "fadeUp" } } },
 * });
 * ```
 */
export function createMotionConfig<const T extends MotionConfig>(config: T): T {
  return config;
}
/**
 * Bind a typed phase lookup to a specific config.
 *
 * @param config - Phases available to this registry.
 * @returns The config and a `getAnimation` function that returns the props for a phase key.
 * The lookup throws if a key is missing at runtime.
 */
export function createMotionRegistry<const T extends MotionConfig>(config: T) {
  return {
    config,
    getAnimation<K extends keyof T>(key: K): T[K]["props"] {
      const phase = Object.hasOwn(config, key) ? config[key] : undefined;
      invariant(
        phase,
        "UNKNOWN_CONFIG_KEY",
        `Motion config has no key "${String(key)}".`,
      );
      return phase.props;
    },
  };
}
/**
 * Create a phase lookup when callers need only the getter.
 *
 * @param config - Phases available to the getter.
 * @returns A function that infers the returned props from the requested phase key.
 * @see {@link createMotionRegistry} to retain the config alongside the getter.
 */
export function createMotionGetter<const T extends MotionConfig>(config: T) {
  return createMotionRegistry(config).getAnimation;
}
/**
 * Read the motion props for one phase directly from a config.
 *
 * @param config - Config containing the phase.
 * @param key - Own phase key in the supplied config.
 * @returns The props for that phase, with the type corresponding to the key.
 * @throws If the phase is missing at runtime.
 */
export function getAnimation<const T extends MotionConfig, K extends keyof T>(
  config: T,
  key: K,
): T[K]["props"] {
  return createMotionRegistry(config).getAnimation(key);
}
