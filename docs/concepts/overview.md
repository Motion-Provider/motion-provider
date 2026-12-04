---
title: "Concepts"
description: "Understand animation definitions, playback, stagger, and reusable motion configuration."
order: 120
---

## Define the movement

An animation definition describes the starting and ending values of a movement. Use named presets through a component’s `animation.mode`, or pass an object with `initial` and `animate` to `Motion`. [Choose a component](/components/quick-reference) based on what you want to animate.

## Set the timing

Duration controls how long each animation plays. Delay holds its start, and easing shapes the rate of change. Text, chain, and image animations can also stagger their tokens, children, or tiles. Try changing both duration and stagger in the [MotionText island](https://playground.motionprovider.dev/islands/motion-text) to see how they interact.

## Coordinate playback

A [controller](/controllers/overview) can play, pause, reverse, and seek the animations registered with it. Use a [registry](/registry/overview) to give reusable configurations a name, and pass a shared controller to the components that should play together.

## Work with HTML and SVG

Motion Provider renders native elements in React. See [DOM Manipulation](/dom-manipulation/overview) for choosing an intrinsic tag, accessing a DOM ref, and animating an existing element with Web Animations.
