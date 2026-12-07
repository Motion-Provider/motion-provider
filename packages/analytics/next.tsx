import Script from "next/script";
import { googleTag } from "./google-tag";

export function GoogleAnalytics({ measurementId }: { measurementId?: string }) {
  const tag = googleTag(measurementId);
  if (!tag) return null;

  return (
    <Script id="motion-google-analytics" strategy="afterInteractive">
      {`${tag.setup}
        var googleTagScript = document.createElement('script');
        googleTagScript.async = true;
        googleTagScript.src = '${tag.src}';
        document.head.appendChild(googleTagScript);`}
    </Script>
  );
}
