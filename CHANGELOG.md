# Changelog

## 1.0.1

### Changed

- The package README documents npm, pnpm, Yarn, and Bun installation, verified framework compatibility, and the stable and prerelease channels. Release and documentation links point to the public repository and CI reports.

## 1.0.0 - 2026-12-04

### Added

- `Motion` accepts an imported animation definition. Use `motion-provider/presets` to import individual presets and keep unused presets out of your bundle.
- `MotionLink` coordinates exit animations before navigation. Shared controllers support imperative play, pause, reverse, seek, and reset.
- `createMotionConfig`, `createMotionGetter`, `createMotionRegistry`, and `getAnimation` support typed animation registries. `useAnimationMixer` combines definitions, and `useReducedMotion` exposes the user's motion preference.
- Added the `drawPath` and `transformRevealUp` presets. SVG path drawing uses stroke-dash attributes, and motion components accept SVG attributes through their props. [SVG draw preset](https://github.com/Motion-Provider/motion-provider/commit/8d0d3e5) · [SVG types](https://github.com/Motion-Provider/motion-provider/commit/ab529fb)

### Changed

- Playback now uses the browser's Web Animations API, replacing the `motion` peer dependency.
- The package now ships ES modules exclusively, requires React 19, and declares Node.js 20 or later for Node consumers.
- Scroll-linked playback batches updates and reuses compiled animations. [Scroll playback changes](https://github.com/Motion-Provider/motion-provider/commit/8dfc154)
- Learning documentation now includes interactive examples for animation and controller patterns. [Learning docs](https://github.com/Motion-Provider/motion-provider/commit/816f2b6)

### Fixed

- Registry lookup and shuffle timing validate their inputs. [Lookup changes](https://github.com/Motion-Provider/motion-provider/commit/f779f19)

### Removed

- Removed `MotionMovie`, `useAnimation`, `useAnimationControl`, and the CommonJS entry point.

### Migrating from 0.8.x

- Upgrade to React 19 and use ES module imports. CommonJS callers can use asynchronous `import("motion-provider")` where their runtime supports it.
- Replace `useAnimationControl()` with `useController()`. Pass the returned controller directly to the motion component and call methods on it. Replace `useAnimation()` state wiring with declarative `controller` props such as `trigger` and `reverse`, or drive playback with a shared controller. [Controller guide](docs/hooks/use-controller.mdx)
- Replace `MotionMovie` with a native `<video>` inside an animated wrapper. On `MotionImage`, move `imageLoading` to the native `loading` prop.
- Review timing and initial visibility against your existing animations. Server markup can include the animation's initial styles, and browser playback attaches after hydration. [Integration guide](docs/integrations/overview.mdx)

```tsx
"use client";

import { Motion, useController } from "motion-provider";
import { fadeIn } from "motion-provider/presets";

export function Reveal() {
  const controller = useController();

  return (
    <>
      <button type="button" onClick={() => void controller.play()}>
        Reveal
      </button>
      <Motion definition={fadeIn} controller={controller}>
        Hello
      </Motion>
    </>
  );
}
```

## 0.8.4 - 2025-11-27

### Changed

- Added the project homepage, repository, issue tracker, and MIT license to the published package manifest. [npm metadata for 0.8.4](https://registry.npmjs.org/motion-provider/0.8.4)

## 0.8.3 - 2025-11-23

### Fixed

- Updated the package's CommonJS and ESM entry paths to point to the files in the published tarball. [npm metadata for 0.8.3](https://registry.npmjs.org/motion-provider/0.8.3)

### Changed

- Declared React and React DOM 18 or 19 as peer dependencies alongside `motion`. [npm metadata for 0.8.3](https://registry.npmjs.org/motion-provider/0.8.3)

## 0.8.2 - 2025-11-23

### Added

- First version listed in the npm registry. It included `MotionContainer`, `MotionChain`, `MotionText`, `MotionImage`, and `MotionMovie`, along with the `useAnimation` and `useAnimationControl` hooks. [npm metadata for 0.8.2](https://registry.npmjs.org/motion-provider/0.8.2)
