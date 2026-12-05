import type { PlaygroundItem } from "@/types/playground.type";

export default [
  {
    id: "animate",
    label: "Animate",
    title: "Create Deterministic Animations Faster Than AI.",
    description:
      "Set the timing and sequence yourself so the same animation plays the way you designed it every time.",
    icon: "/assets/icons/playground-play.png",
    videoSrc: "/assets/videos/1.mp4",
  },
  {
    id: "import",
    label: "Import",
    title: "Import Your Own Code Or Use Presets To Animate.",
    description:
      "Bring in your own markup or start with a ready-made layout, then animate the elements you want to move.",
    icon: "/assets/icons/playground-plus.png",
    videoSrc: "/assets/videos/2.mp4",
  },
  {
    id: "local",
    label: "Work Locally",
    title: "Work & Animate Locally.",
    description:
      "Build and preview animations in your browser as you iterate on your project.",
    icon: "/assets/icons/playground-computer.png",
    videoSrc: "/assets/videos/3.mp4",
  },
  {
    id: "islands",
    label: "Islands",
    title: "Discover Motion Provider Islands.",
    description:
      "Explore one Motion Provider component at a time and see how its settings affect the animation.",
    icon: "/assets/icons/playground-island.png",
    videoSrc: "/assets/videos/4.mp4",
  },
] as const satisfies readonly [PlaygroundItem, ...PlaygroundItem[]];
