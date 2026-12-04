---
title: "Components"
description: "Choose a Motion Provider component for wrappers, direct keyframes, sequences, text, images, or navigation."
order: 110
---

| To animate | Use | Try it |
| --- | --- | --- |
| An element with named presets | `MotionContainer` with an `animation` prop | [Wrapper presets](https://playground.motionprovider.dev/islands/motion-container) |
| An element with direct keyframes | `Motion` with a `definition` and optional `timing` | [Direct animation](https://playground.motionprovider.dev/islands/motion) |
| A string word by word or character by character | `MotionText` with `animation` and optional split settings in `config` | [Text stagger](https://playground.motionprovider.dev/islands/motion-text) |
| Children in sequence | `MotionChain` with a shared `animation` or one entry per child in `animations` | [Staggered sequence](https://playground.motionprovider.dev/islands/motion-chain) |
| The tiles of an image | `MotionImage` with `animation` and `config` containing `img` and `pieces` | [Image reveal](https://playground.motionprovider.dev/islands/motion-image) |
| Navigation with an exit animation | [`MotionLink`](/components/motion-link) with an `href` and a shared controller | [Animated navigation](https://playground.motionprovider.dev/islands/motion-link) |

Use the [Concepts overview](/concepts/overview) to choose how the motion is defined and when it plays. To build a complete example, start with [Learn by practicing](/learn).
