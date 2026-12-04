<h1 align="center"><img width="450" alt="Motion Provider logo" src="./public/brand-lockup.png" />

<p align="center">
  <a href="https://www.npmjs.com/package/motion-provider">
    <img src="https://img.shields.io/npm/dm/motion-provider?color=A36439&label=downloads" alt="Monthly downloads">
  </a>
  <a href="https://www.npmjs.com/package/motion-provider">
    <img src="https://img.shields.io/npm/v/motion-provider?color=C42D4E&label=version" alt="npm version">
  </a>
  <a href="https://github.com/Motion-Provider/motion-provider/blob/main/LICENSE">
    <img src="https://img.shields.io/npm/l/motion-provider?color=D1C311" alt="MIT License">
  </a>
  <a href="https://github.com/Motion-Provider/motion-provider/stargazers">
    <img src="https://img.shields.io/github/stars/Motion-Provider/motion-provider?color=E3B341" alt="GitHub stars">
  </a>
  <a href="https://github.com/Motion-Provider/motion-provider/releases">
    <img src="https://img.shields.io/github/v/release/Motion-Provider/motion-provider?color=8957E5" alt="Latest release">
  </a>
</p>

<p align="center">
  <a href="https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml">
    <img src="https://github.com/Motion-Provider/motion-provider/actions/workflows/ci.yml/badge.svg?branch=main" alt="Continuous Integration">
  </a>
  <a href="https://github.com/Motion-Provider/motion-provider/actions/workflows/release.yml">
    <img src="https://github.com/Motion-Provider/motion-provider/actions/workflows/release.yml/badge.svg" alt="Release Pipeline">
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Powered_by-WAAPI-FF7139" alt="Web Animations API">
  <img src="https://img.shields.io/badge/ESM-supported-F7DF1E" alt="ESM Support">
</p>

## Motion Provider 

<center>
  <p>
    Motion Provider is an open-source animation library for React and the DOM. It provides typed animation presets, React components, and playback controls built on the Web Animations API(WAAPI).
  </p>
</center>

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
