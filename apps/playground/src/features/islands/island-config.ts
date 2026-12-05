import chain from "@assets/assets/backgrounds/motion-chain-illustration.webp";
import container from "@assets/assets/backgrounds/motion-container-illustration.webp";
import image from "@assets/assets/backgrounds/motion-image-illustration.webp";
import link from "@assets/assets/backgrounds/motion-link-illustration.webp";
import motion from "@assets/assets/backgrounds/motion-motion-illustration.webp";
import text from "@assets/assets/backgrounds/motion-text-illustration.webp";
import { settingsFor } from "../../constants/motion.config";

export const ISLANDS = {
  "motion-text": {
    name: "MotionText",
    description: "Animate a headline and body copy by word or character.",
    image: text,
  },
  "motion-chain": {
    name: "MotionChain",
    description:
      "Stagger a sequence of rings and shape the rhythm between them.",
    image: chain,
  },
  "motion-container": {
    name: "MotionContainer",
    description: "Apply preset animations to an element and its contents.",
    image: container,
  },
  "motion-image": {
    name: "MotionImage",
    description: "Reveal a tiled image on load, hover, or click.",
    image: image,
  },
  "motion-link": {
    name: "MotionLink",
    description: "Play an exit animation before navigating to another view.",
    image: link,
  },
  motion: {
    name: "Motion",
    description: "Set the starting values of a direct animation definition.",
    image: motion,
  },
};

export type IslandId = keyof typeof ISLANDS;

export function isIslandId(value: string): value is IslandId {
  return Object.hasOwn(ISLANDS, value);
}

export const islandIds = Object.keys(ISLANDS).filter(isIslandId);

export function islandPath(id: IslandId) {
  return `/islands/${id}/`;
}

export const SAMPLE_IMAGES = [
  { src: image.src, alt: "Sample 1" },
  { src: chain.src, alt: "Sample 2" },
  { src: text.src, alt: "Sample 3" },
] as const;

export function initialIslandSettings(id: IslandId) {
  const motion = settingsFor("MotionContainer");
  switch (id) {
    case "motion-text":
      motion.modes = ["fadeUp", "filterBlurIn"];
      motion.stagger = 0.04;
      break;
    case "motion-chain":
      motion.modes = ["scaleZoomIn", "fadeIn"];
      motion.stagger = 0.12;
      break;
    case "motion-image":
      motion.modes = ["clipDown", "filterBlurIn"];
      motion.transition = "gentle";
      motion.duration = 1;
      motion.order = "sinusoidal";
      motion.stagger = 1.5;
      motion.pieces = 49;
      break;
  }

  return {
    motion,
    heading: "Make words move.",
    body: "Good motion gives every word its own moment. Try editing this sentence to see it in motion.",
    textSize: 18,
    textSpacing: 0,
    count: 9,
    tint: "#f58b61",
    label: id === "motion" ? "Motion" : "Motion Provider",
    shape: "round" as "round" | "square",
    image: { src: SAMPLE_IMAGES[0].src, isSample: true },
    alt: SAMPLE_IMAGES[0].alt as string,
    from: "Overview",
    to: "Details",
    linkLabel: "Continue",
    wait: 0,
    axis: "vertical" as "vertical" | "horizontal",
    offset: 32,
    scale: 85,
    opacity: 0,
  };
}

export type IslandSettings = ReturnType<typeof initialIslandSettings>;
