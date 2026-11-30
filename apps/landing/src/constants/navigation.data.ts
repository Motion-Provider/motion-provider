import chainArtwork from "@assets/assets/backgrounds/motion-chain-illustration.webp";
import sliderArtwork from "@assets/assets/backgrounds/motion-image-illustration.webp";
import textArtwork from "@assets/assets/backgrounds/motion-text-illustration.webp";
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

const islandPresets = [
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
    artwork: textArtwork,
  },
  {
    id: "motion-chain",
    label: "MotionChain",
    description: "Sequence a group of elements.",
    artwork: chainArtwork,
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

export const islandLinks = islandPresets.map(({ id, ...link }) => ({
  ...link,
  href: `${playgroundUrl}/islands/${id}`,
}));

export const workspaceLink = {
  label: "Workspace",
  href: playgroundUrl,
  description: "Start a project from HTML or a template.",
};

export const docsMenu = {
  label: "Docs",
  columns: {
    primary: [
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
    ],
    secondary: [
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
} satisfies { label: string; columns: MegaMenuColumns };

export const navigationMenus = [
  docsMenu,
  {
    label: "Playground",
    columns: {
      primary: [
        {
          title: "Quick access",
          links: [workspaceLink],
        },
        {
          title: "Ready Presets",
          links: [
            {
              label: "Feature grid",
              href: `${playgroundUrl}/?template=features`,
            },
            {
              label: "Pricing cards",
              href: `${playgroundUrl}/?template=pricing`,
            },
            {
              label: "Image gallery",
              href: `${playgroundUrl}/?template=gallery`,
            },
          ],
        },
      ],
      secondary: [
        {
          title: "Island playgrounds",
          links: islandLinks.filter((link) => "artwork" in link),
        },
      ],
    },
  },
] satisfies readonly { label: string; columns: MegaMenuColumns }[];

export type MegaMenuColumns = {
  primary: readonly MegaMenuGroup[];
  secondary: readonly MegaMenuGroup[];
};

export const homeLink = { label: "Home", href: "/" };
export const faqLink = { label: "FAQ", href: "/#faq" };
