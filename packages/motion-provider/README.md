
<h1 align="center">
  <img width="450" alt="Motion Provider logo" src="https://raw.githubusercontent.com/Motion-Provider/motion-provider/main/public/brand-lockup.png" />
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/dm/motion-provider?color=A36439&label=downloads" alt="Monthly downloads" /></a>
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/v/motion-provider?color=C42D4E&label=version" alt="npm version" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider/blob/main/packages/motion-provider/LICENSE"><img src="https://img.shields.io/npm/l/motion-provider?color=D1C311" alt="MIT License" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider/stargazers"><img src="https://img.shields.io/github/stars/Motion-Provider/motion-provider?color=E3B341" alt="GitHub stars" /></a>
  <a href="https://github.com/Motion-Provider/motion-provider/releases/tag/v1.0.0"><img src="https://img.shields.io/github/v/tag/Motion-Provider/motion-provider?filter=v1.0.0&amp;color=8957E5" alt="Release tag v1.0.0" /></a>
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
  <a href="https://motionprovider.dev"><strong>Website</strong></a> ·
  <a href="https://docs.motionprovider.dev"><strong>Documentation</strong></a> ·
  <a href="https://playground.motionprovider.dev"><strong>Playground</strong></a> ·
  <a href="https://github.com/Motion-Provider/motion-provider"><strong>GitHub</strong></a>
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
- **ESM-first distribution** — Designed for modern JavaScript and TypeScript environments.

## Installation

Install Motion Provider using your preferred package manager:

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

## Requirements

- React 19 or later within the 19.x release line.
- Node.js 20 or later.
- A modern browser supporting the Web Animations API.

## Quick Start

Import the `Motion` component alongside an animation definition:

```tsx
import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";

export function Intro() {
  return (
    <Motion definition={fadeIn}>
      Hello copy paste guy 😀
    </Motion>
  );
}
```

The animation definition describes how the element animates, while the `Motion` component handles its execution.

Explore additional examples and animation patterns in the [documentation](https://docs.motionprovider.dev).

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
| [Website](https://motionprovider.dev) | Discover the library, its capabilities, architecture, and interactive showcases. |
| [Documentation](https://docs.motionprovider.dev) | Explore getting-started guides, API references, integration guides, and practical tutorials. |
| [Playground](https://playground.motionprovider.dev) | Experiment with animations and explore animation behavior directly in your browser. |
| [GitHub](https://github.com/Motion-Provider/motion-provider) | Browse the source code, development progress, and repository. |
| [npm](https://www.npmjs.com/package/motion-provider) | View published versions and package metadata. |
| [Release v1.0.0](https://github.com/Motion-Provider/motion-provider/releases/tag/v1.0.0) | View the tagged source and source archives. |
| [Changelog](https://github.com/Motion-Provider/motion-provider/blob/main/CHANGELOG.md) | Track additions, improvements, fixes, and breaking changes. |

## Contributing

Motion Provider is an open-source project. Contributions, bug reports, feature requests, and feedback are welcome.

- [Contribution guidelines](https://github.com/Motion-Provider/motion-provider/blob/main/CONTRIBUTIONS.MD)
- [Report an issue](https://github.com/Motion-Provider/motion-provider/issues)
- [Submit a pull request](https://github.com/Motion-Provider/motion-provider/pulls)

## License

Motion Provider is released under the **MIT License**.

---

<p align="center">
  <strong>Define. Compose. Animate.</strong>
</p>

<p align="center">
  <a href="https://motionprovider.dev">motionprovider.dev</a>
</p>
