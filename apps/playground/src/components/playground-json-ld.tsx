import { SEO } from "@/constants/seo.config";

export function PlaygroundJsonLd({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}) {
  const home = SEO.siteUrl.href;
  const url = new URL(path, SEO.siteUrl).href;
  const websiteId = `${home}#website`;
  const applicationId = `${home}#application`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: home,
        name: SEO.siteName,
        description: SEO.description,
        inLanguage: SEO.language,
        publisher: { "@id": "https://motionprovider.dev/#organization" },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: SEO.language,
        isPartOf: { "@id": websiteId },
        about: { "@id": applicationId },
      },
      {
        "@type": "WebApplication",
        "@id": applicationId,
        url: home,
        name: SEO.siteName,
        description: SEO.description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        image: new URL(SEO.ogImage.url, SEO.siteUrl).href,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Escape HTML delimiters in the JSON string.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
