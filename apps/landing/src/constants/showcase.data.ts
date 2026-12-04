import chain from "@assets/assets/backgrounds/motion-chain-illustration.webp";
import container from "@assets/assets/backgrounds/motion-container-illustration.webp";
import image from "@assets/assets/backgrounds/motion-image-illustration.webp";
import link from "@assets/assets/backgrounds/motion-link-illustration.webp";
import motion from "@assets/assets/backgrounds/motion-motion-illustration.webp";
import text from "@assets/assets/backgrounds/motion-text-illustration.webp";
import type { ShowcaseItem } from "@/types/showcase.type";

export default [
  {
    id: "motion-container.demo",
    slot: 0,
    title: "<MotionContainer />",
    tagline: "Wrap anything. It animates on view.",
    desc: "A viewport-triggered wrapper. Drop it around any element, pick a preset, ship.",
    imgSrc: container,
    snippet: `import { MotionContainer } from "motion-provider";

export default function Example() {
  return (
    <MotionContainer animation={{ mode: ["fadeIn", "filterBlurIn"] }}>
      <p>Make your interface move.</p>
    </MotionContainer>
  );
}`,
  },
  {
    id: "motion-text.demo",
    slot: 1,
    title: "<MotionText />",
    tagline: "Split. Stagger. Reveal.",
    desc: "Breaks text into pieces and staggers a preset across them. Headlines stop being static, they're more like — ALIVE.",
    imgSrc: text,
    snippet: `import { MotionText } from "motion-provider";

export default function Example() {
  return (
    <MotionText
      animation={{ mode: ["flash", "filterBlurIn"] }}
      config={{ delayLogic: "chaotic" }}
      elementType="h3"
    >
      Motion Provider
    </MotionText>
  );
}`,
  },
  {
    id: "motion-link.demo",
    slot: 4,
    title: "<MotionLink />",
    tagline: "Click. Hover. Tap.",
    desc: "Waits for reverse playback of existing animations before navigating. Wire it with useController() to perform seamless transitions between pages.",
    imgSrc: link,
    snippet: `"use client";

import {
  MotionContainer,
  MotionLink,
  MotionText,
  useController,
} from "motion-provider";

export default function Page() {
  const controls = useController();
  const playback = { controls, trigger: true };

  return (
    <>
      <MotionText
        animation={{ mode: ["filterBlurIn", "textShimmer"] }}
        controller={playback}
        elementType="h1"
      >
        Make your interface move.
      </MotionText>
      <MotionContainer
        animation={{ mode: "fadeUp", delay: 0.15 }}
        controller={playback}
        elementType="p"
      >
        One config. Shared playback. Animated navigation.
      </MotionContainer>
      <MotionLink href="/posts" controller={controls}>
        Read the posts
      </MotionLink>
    </>
  );
}`,
  },
  {
    id: "motion-image.demo",
    slot: 3,
    title: "<MotionImage />",
    tagline: "One image. Hundreds of pieces.",
    desc: "Fragments an image into a grid of tiles and animates each piece independently using deterministic algorithms.",
    imgSrc: image,
    snippet: `import { MotionImage } from "motion-provider";

export default function Example() {
  return (
    <MotionImage
      alt="Mountain peaks at sunrise"
      config={{
        img: "/your-image.jpg",
        pieces: 64,
        delayLogic: "sinusoidal",
        duration: 0.1,
      }}
      animation={{
        mode: ["clipDown", "filterBlurIn"],
        transition: "gentle",
      }}
    />
  );
}`,
  },
  {
    id: "motion-chain.demo",
    slot: 2,
    title: "<MotionChain />",
    tagline: "Sequence without timelines.",
    desc: "Animates a group of elements or nodes in sequence. Auto-detects the order & timing.",
    imgSrc: chain,
    snippet: `import { MotionChain } from "motion-provider";

export default function Example() {
  return (
    <svg viewBox="0 0 120 40" aria-label="Three animated circles" role="img">
      <MotionChain
        animations={[
          { mode: "fadeRight" },
          { mode: "fadeUp" },
          { mode: "fadeLeft" },
        ]}
        config={{ duration: 0.24 }}
        elementType="g"
      >
        <circle cx={20} cy={20} r={8} />
        <circle cx={60} cy={20} r={8} />
        <circle cx={100} cy={20} r={8} />
      </MotionChain>
    </svg>
  );
}`,
  },
  {
    id: "motion-motion.demo",
    slot: 5,
    title: "<Motion />",
    tagline: "Lighten up version of the container.",
    desc: "Unopinionated wrapper that feels eased. Best for lightweight and simple animations.",
    imgSrc: motion,
    snippet: `import { Motion } from "motion-provider";
import { spin } from "motion-provider/presets";

export default function Example() {
  return (
    <>
      <Motion definition={spin} timing={{ duration: 2 }}>
        Preset animation
      </Motion>

      <Motion
        definition={{
          initial: { opacity: 0, y: 24, scale: 0.96 },
          animate: { opacity: 1, y: 0, scale: 1 },
        }}
        timing={{ duration: 0.6, easing: "ease-out" }}
      >
        Custom animation
      </Motion>
    </>
  );
}`,
  },
] as const satisfies readonly ShowcaseItem[];
