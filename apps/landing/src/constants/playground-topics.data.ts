import {
  ActivityIcon,
  ImportIcon,
  LaptopIcon,
  LayersIcon,
  type LucideIcon,
} from "lucide-react";

export type PlaygroundTopic = {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
  videoSrc?: string;
  poster?: string;
  captionsSrc?: string;
};

export const playgroundTopics: readonly [
  PlaygroundTopic,
  ...PlaygroundTopic[],
] = [
  {
    id: "animate",
    label: "Animate",
    title: "Create Deterministic Animations Faster Than AI.",
    description:
      "Set the timing and sequence yourself so the same animation plays the way you designed it every time.",
    icon: ActivityIcon,
    videoSrc: "/assets/videos/1.mkv",
  },
  {
    id: "import",
    label: "Import",
    title: "Import Your Own Code Or Use Presets To Animate.",
    description:
      "Bring in your own markup or start with a ready-made layout, then animate the elements you want to move.",
    icon: ImportIcon,
    videoSrc: "/assets/videos/2.mkv",
  },
  {
    id: "local",
    label: "Work Locally",
    title: "Work & Animate Locally.",
    description:
      "Build and preview animations in your browser as you iterate on your project.",
    icon: LaptopIcon,
    videoSrc: "/assets/videos/3.mkv",
  },
  {
    id: "islands",
    label: "Islands",
    title: "Discover Motion Provider Islands.",
    description:
      "Explore one Motion Provider component at a time and see how its settings affect the animation.",
    icon: LayersIcon,
    videoSrc: "/assets/videos/4.mkv",
  },
];
