import sliderArtwork from "@assets/assets/backgrounds/motion-image-illustration.webp";
import type { StaticImageData } from "next/image";
import galleryArtwork from "../../../docs/public/docs/learn/thumbnail-gallery/orbit-dive.webp";

export const playgroundUrl = "https://playground.motionprovider.dev";
export const docsUrl = "https://docs.motionprovider.dev";
export const githubUrl = "https://github.com/Motion-Provider/motion-provider";

export type MegaMenuGroup = {
  title: string;
  links: readonly {
    label: string;
    href: string;
    description?: string;
    artwork?: StaticImageData;
  }[];
};

export const islandPresets = [
  {
    id: "motion-container",
    label: "MotionContainer",
    description: "Animate a wrapper with presets.",
  },
  {
    id: "motion",
    label: "Motion",
    description: "Animate with your own keyframes.",
  },
  {
    id: "motion-text",
    label: "MotionText",
    description: "Stagger words or characters.",
  },
  {
    id: "motion-chain",
    label: "MotionChain",
    description: "Sequence a group of elements.",
  },
  {
    id: "motion-image",
    label: "MotionImage",
    description: "Reveal an image tile by tile.",
  },
  {
    id: "motion-link",
    label: "MotionLink",
    description: "Play an exit before navigating.",
  },
] as const;

const islandLinks = islandPresets.map(({ id, ...link }) => ({
  ...link,
  href: `${playgroundUrl}/islands/${id}`,
}));

export const navigationMenus = [
  {
    label: "Docs",
    groups: [
      {
        title: "Documentation",
        links: [
          {
            label: "Docs home",
            href: docsUrl,
            description: "Explore the documentation and examples.",
          },
          {
            label: "Components",
            href: `${docsUrl}/components/quick-reference`,
            description: "Find the right component for the job.",
          },
          {
            label: "Concepts",
            href: `${docsUrl}/concepts/overview`,
            description: "Explore presets and animation modules.",
          },
          {
            label: "Controlled Animation System",
            href: `${docsUrl}/registry/cas-extended`,
            description: "Coordinate playback with a shared controller.",
          },
        ],
      },
      {
        title: "Learn by practicing",
        links: [
          {
            label: "Thumbnail gallery",
            href: `${docsUrl}/learn/thumbnail-gallery`,
            description: "Animate a filmstrip and its main image.",
            artwork: galleryArtwork,
          },
          {
            label: "Image slider",
            href: `${docsUrl}/learn/dynamic-animations/image-slider`,
            description: "Build a stack of animated photos.",
            artwork: sliderArtwork,
          },
          { label: "All tutorials", href: `${docsUrl}/learn` },
        ],
      },
    ],
  },
  {
    label: "Playground",
    groups: [
      {
        title: "Quick access",
        links: [
          {
            label: "Workspace",
            href: playgroundUrl,
            description: "Start a project from HTML or a template.",
          },
          ...islandLinks.slice(0, 2),
        ],
      },
      { title: "Island presets", links: islandLinks.slice(2) },
    ],
  },
] satisfies readonly { label: string; groups: readonly MegaMenuGroup[] }[];

export const homeLink = { label: "Home", href: "/" };
export const faqLink = { label: "FAQ", href: "/#faq" };
