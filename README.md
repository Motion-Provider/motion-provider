
<h1 align="center">
  <img width="450" alt="Motion Provider logo" src="./public/brand-lockup.png" />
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
  Motion Provider is an open-source, preset-driven animation library for React and the DOM, powered by the native Web Animations API (WAAPI).
</p>

<p align="center">
  <a href="https://motionprovider.dev"><strong>Website</strong></a> ·
  <a href="https://docs.motionprovider.dev"><strong>Documentation</strong></a> ·
  <a href="https://playground.motionprovider.dev"><strong>Playground</strong></a> ·
  <a href="https://github.com/Motion-Provider/motion-provider/releases/tag/v1.0.0"><strong>Release v1.0.0</strong></a>
</p>

---

## Overview

Motion Provider provides a declarative approach to implementing and orchestrating web animations through reusable animation definitions, React components, hooks, and playback controls.

The library is built on the native Web Animations API and distributed as ES modules with TypeScript declarations.

## Installation

```sh
npm install motion-provider
```

Motion Provider is also available through other major package managers:

| Package manager | Command |
| --- | --- |
| pnpm | `pnpm add motion-provider` |
| Yarn | `yarn add motion-provider` |
| Bun | `bun add motion-provider` |

## Quick Start

```tsx
import { Motion } from "motion-provider";
import { fadeIn } from "motion-provider/presets";

export function Intro() {
  return (
    <Motion definition={fadeIn}>
      Hello, Motion Provider.
    </Motion>
  );
}
```

Explore additional animation definitions, components, and integration examples in the [documentation](https://docs.motionprovider.dev).

## Monorepo Apps

| App | Purpose | Public Site | Local Setup |
| --- | --- | --- | --- |
| Landing | Library overview, showcase, and interactive demos | [motionprovider.dev](https://motionprovider.dev) | [README](apps/landing/README.md) |
| Docs | Guides, API references, and tutorials | [docs.motionprovider.dev](https://docs.motionprovider.dev) | [README](apps/docs/README.md) |
| Playground | Browser workspace and component editors | [playground.motionprovider.dev](https://playground.motionprovider.dev) | [README](apps/playground/README.md) |

The published library lives in [`packages/motion-provider`](packages/motion-provider).

Documentation articles and examples live in [`docs`](docs).

## Develop Locally

Use Node.js 24 or later and the npm version declared in [`package.json`](package.json).

Run the following commands from the repository root:

```sh
npm ci
npm run build
```

See the [contribution guide](CONTRIBUTIONS.MD) for workspace setup, development commands, testing, and pull requests.

## Releases

Motion Provider is published to the public npm registry through an automated GitHub Actions release pipeline.

- [npm package](https://www.npmjs.com/package/motion-provider)
- [GitHub release tag v1.0.0](https://github.com/Motion-Provider/motion-provider/releases/tag/v1.0.0)
- [Changelog](CHANGELOG.md)
- [Continuous integration](https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml)
- [Release pipeline](https://github.com/Motion-Provider/motion-provider/actions/workflows/release.yml)

## Contributing

Contributions, bug reports, feature requests, and feedback are welcome.

- [Contribution guidelines](CONTRIBUTIONS.MD)
- [Report an issue](https://github.com/Motion-Provider/motion-provider/issues)
- [Pull requests](https://github.com/Motion-Provider/motion-provider/pulls)

## License

Motion Provider is released under the [MIT License](packages/motion-provider/LICENSE).

---

<p align="center">
  <strong>Define. Compose. Animate.</strong>
</p>

<p align="center">
  <a href="https://motionprovider.dev">motionprovider.dev</a>
</p>
