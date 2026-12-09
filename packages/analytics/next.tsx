import Script from "next/script";
import { type GoogleTagOptions, googleTag } from "./google-tag";

export function GoogleAnalytics(options: GoogleTagOptions) {
  const tag = googleTag(options);
  if (!tag) return null;

  return (
    <>
      <Script id="motion-google-analytics" strategy="afterInteractive">
        {tag.setup}
      </Script>
      <Script src={tag.src} strategy="afterInteractive" />
    </>
  );
}
