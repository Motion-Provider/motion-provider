import type { FooterData } from "@/types/footer.type";
import {
  faqLink,
  githubUrl,
  homeLink,
  navigationMenus,
} from "./navigation.data";

export const FOOTER_DATA: FooterData = {
  brand: "Motion Provider",
  tagline: { lead: "Preset-driven.", accent: "Animated." },
  copyrightYear: 2026,
  groups: [
    ...navigationMenus.map(({ label, groups }) => ({
      id: label.toLowerCase(),
      title: label,
      links: groups.flatMap(({ links }) =>
        links.map(({ label, href }) => ({ label, href })),
      ),
    })),
    {
      id: "resources",
      title: "Resources",
      links: [
        homeLink,
        faqLink,
        { label: "GitHub", href: githubUrl },
        {
          label: "npm",
          href: "https://www.npmjs.com/package/motion-provider",
        },
        {
          label: "Releases",
          href: "https://github.com/Motion-Provider/motion-provider/releases",
        },
        {
          label: "Issues",
          href: "https://github.com/Motion-Provider/motion-provider/issues",
        },
      ],
    },
    {
      id: "follow",
      title: "Follow us",
      links: [
        { label: "GitHub", href: "https://github.com/Motion-Provider" },
        { label: "X", href: "https://x.com/motionprovider" },
        { label: "daily.dev", href: "https://app.daily.dev/" },
        { label: "Bluesky", href: "https://bsky.app/profile/motionprovider" },
      ],
    },
    {
      id: "contact",
      title: "Contact",
      links: [
        { label: "hello@burakdev.com", href: "mailto:hello@burakdev.com" },
        { label: "burakdev.com", href: "https://burakdev.com" },
      ],
    },
  ],
  legal: [
    {
      label: "MIT License",
      href: "https://github.com/Motion-Provider/motion-provider/blob/main/LICENSE",
    },
  ],
};
