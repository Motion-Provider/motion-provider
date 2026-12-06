
<h1 align="center">
  <img width="450" alt="Motion Provider logo" src="https://raw.githubusercontent.com/Motion-Provider/motion-provider/main/public/brand-lockup.png" />
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/dm/motion-provider?color=A36439&label=downloads" alt="Monthly downloads" /></a>
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/v/motion-provider?color=C42D4E&label=version" alt="npm version" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider/blob/main/packages/motion-provider/LICENSE"><img src="https://img.shields.io/npm/l/motion-provider?color=D1C311" alt="MIT License" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider"><img src="https://img.shields.io/github/stars/Motion-Provider/motion-provider?color=E3B341" alt="GitHub stars" /></a>
</p>

<p align="center">
  <a href="https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml"><img src="https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml/badge.svg?branch=main" alt="Continuous Integration" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider/actions/workflows/release.yml"><img src="https://github.com/Motion-Provider/motion-provider/actions/workflows/release.yml/badge.svg" alt="Release Pipeline" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Powered_by-WAAPI-FF7139" alt="Web Animations API" />
  <img src="https://img.shields.io/badge/ESM-supported-F7DF1E" alt="ESM Support" />
</p>

<p align="center">
  Motion Provider is an open-source, preset-driven animation library for React and the DOM, powered by the native <a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API">Web Animations API (WAAPI)</a>.
</p>

<p align="center">
  <a href="https://motionprovider.dev"><strong>Landing</strong></a> ·
  <a href="https://docs.motionprovider.dev"><strong>Documentation</strong></a> ·
  <a href="https://playground.motionprovider.dev"><strong>Playground</strong></a> ·
  <a href="https://github.com/Motion-Provider/motion-provider/releases"><strong>Releases</strong></a>
</p>

---

## Overview

Motion Provider simplifies the implementation and orchestration of web animations through a declarative, preset-driven architecture.

Built on top of the native **Web Animations API (WAAPI)**, it provides reusable animation definitions, React components, hooks, and playback controls without requiring developers to manage animation lifecycles directly.

## Features

- **Preset-driven animations** — Compose animations using reusable, predefined animation definitions.
- **Native animation engine** — Powered by the browser's Web Animations API.
- **Declarative React API** — Define animation behavior directly within your components.
- **Playback controls** — Programmatically control animation execution and state.
- **TypeScript support** — Fully typed public APIs and animation definitions.
- **Tree-shakable exports** — Import only the APIs and presets your application requires.
- **ES module distribution** — Designed for modern JavaScript and TypeScript environments.
- **Introducing the Centralized Animation System(CAS)** — Take ownership over all your DOM and wire them into one central system to prov

## Installation

Each package manager installs the same package from the public npm registry.

### npm

```sh
npm install motion-provider
```

### pnpm

```sh
pnpm add motion-provider
```

### Yarn

```sh
yarn add motion-provider
```

### Bun

```sh
bun add motion-provider
```

## Quick Start

Fade in some stuff.

```tsx
import { MotionContainer } from "motion-provider";

export function Example() {
  return (
    <MotionContainer animation={{ mode: "fadeIn" }}>
      Hello copy paste guy 😀
    </MotionContainer>
  );
}
```

Fade in some stuff with lighter imports.

```tsx
import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";

export function ExampleLighter() {
  return (
    <Motion definition={fadeIn}>
      Hello copy paste guy 😀
    </Motion>
  );
}
```

Mix animations.

```tsx
import { MotionContainer } from "motion-provider";

export function ExampleMixed() {
  return (
    <MotionContainer 
      animation={{ 
        mode: ["fadeIn", "filterBlurIn"] 
      }}
    >
      Hello copy paste guy 😀
    </MotionContainer>
  );
}
```

> These aren't even the tip of the iceberg.. Explore additional animation definitions, components, and integration examples in the [documentation](https://docs.motionprovider.dev).

## Compatibility

Motion Provider ships ES modules and TypeScript declarations. It requires React `^19.0.0` and Node.js `>=20`. Animation playback requires a browser with the Web Animations API.

The production fixtures cover React with Vite, Next.js App Router SSR and Pages Router SSR and static export, Astro with React islands, and TanStack Start on Node.js. The package-manager consumer fixtures run on Node.js, including an npm check on Node.js 20.

### Release channels

These commands use `latest`, the stable npm channel. Alpha releases use `alpha`, beta releases use `beta`, and release candidates use `next`. When a prerelease tag is available, append it to the package name, as in `npm install motion-provider@next`.


## Package Exports

Motion Provider exposes two public entry points:

| Entry point | Description |
| --- | --- |
| `motion-provider` | React components, hooks, playback controls, and configuration helpers. |
| `motion-provider/presets` | Reusable, individually importable animation definitions. |

```tsx
import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";
```

## Documentation & Resources

Explore the Motion Provider ecosystem:

| Resource | Description |
| --- | --- |
| [Landing app setup](https://github.com/Motion-Provider/motion-provider/blob/main/apps/landing/README.md) | Run the library overview and interactive showcases locally. |
| [Documentation](https://github.com/Motion-Provider/motion-provider/tree/main/docs) | Browse getting-started guides, API references, and integration guides. |
| [Playground setup](https://github.com/Motion-Provider/motion-provider/blob/main/apps/playground/README.md) | Run the interactive animation playground locally. |
| [GitHub](https://github.com/Motion-Provider/motion-provider) | Browse the source code, development progress, and repository. |
| [npm](https://www.npmjs.com/package/motion-provider) | View published versions and package metadata. |
| [GitHub Releases](https://github.com/Motion-Provider/motion-provider/releases) | Find release notes and assets when available. |
| [Changelog](https://github.com/Motion-Provider/motion-provider/blob/main/CHANGELOG.md) | Track additions, improvements, fixes, and breaking changes. |
| [CI and bundle-size report artifacts](https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml) | View compatibility checks and measured bundle sizes. |

## Contributing

Motion Provider is an open-source project. Contributions, bug reports, feature requests, and feedback are welcome.

- [Contribution guidelines](https://github.com/Motion-Provider/motion-provider/blob/main/CONTRIBUTIONS.MD)
- [Report an issue](https://github.com/Motion-Provider/motion-provider/issues)
- [Submit a pull request](https://github.com/Motion-Provider/motion-provider/pulls)

## License

Motion Provider is released under the [MIT License](https://github.com/Motion-Provider/motion-provider/blob/main/packages/motion-provider/LICENSE).

---

<p align="center">
  <strong>Define. Compose. Animate.</strong>
</p>
