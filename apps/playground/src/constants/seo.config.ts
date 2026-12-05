import type { Metadata } from "next";

export const SEO = {
  siteUrl: new URL("https://playground.motionprovider.dev"),
  siteName: "Motion Playground",
  title: "Motion Playground | Build and Preview React Animations",
  description:
    "Import HTML, tune Motion Provider animations in a live sandbox, and export React code.",
  language: "en",
  locale: "en_US",
  themeColor: "#070505",
  author: { name: "Burak Bilen", url: "https://burakdev.com" },
  ogImage: {
    url: "/og-image.png",
    width: 1112,
    height: 475,
    type: "image/png",
    alt: "Motion Provider — preset-driven animation engine for the web and React",
  },
};

export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: SEO.siteName,
      locale: SEO.locale,
      title,
      description,
      images: [SEO.ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SEO.ogImage],
    },
  };
}
