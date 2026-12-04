<h1 align="center"><img width="50" height="50" alt="Motion Provider logo" src="./public/brand-lockup.png" /><br />Motion Provider (Beta)</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/dm/motion-provider?color=A36439&label=npm" alt="npm downloads per month"></a>
  <a href="https://www.npmjs.com/package/motion-provider"><img src="https://img.shields.io/npm/v/motion-provider?color=C42D4E&label=version" alt="npm version"></a>
  <img alt="NPM License" src="https://img.shields.io/npm/l/motion-provider?color=D1C311">
</p>

Motion Provider is an open-source animation library for React and the DOM. It provides typed animation presets, React components, and playback controls built on the Web Animations API.

> This beta is under active development. Production use is discouraged.

## Install the library

```sh
npm install motion-provider
```

## Monorepo apps

| App | Purpose | Public site | Local setup |
| --- | --- | --- | --- |
| Landing | Library overview, showcase, and interactive demos | [motionprovider.dev](https://motionprovider.dev) | [Landing README](apps/landing/README.md) |
| Docs | Guides, component reference, and tutorials | [docs.motionprovider.dev](https://docs.motionprovider.dev) | [Docs README](apps/docs/README.md) |
| Playground | Browser workspace and single-component editors | [playground.motionprovider.dev](https://playground.motionprovider.dev) | [Playground README](apps/playground/README.md) |

The published library lives in [`packages/motion-provider`](packages/motion-provider). The documentation articles and examples live in [`docs`](docs).

## Develop locally

Use Node.js 24 or later and the npm version declared in [`package.json`](package.json). Run these commands from the repository root.

```sh
npm ci
npm run build
```

See the [contribution guide](CONTRIBUTIONS.MD) for workspace setup, development commands, tests, and pull requests.
