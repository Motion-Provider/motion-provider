import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@motion/analytics/next";
import type { ReactNode } from "react";
import { SEO } from "@/constants/seo.config";
import { fontAnnotation, fontPrimary, fontSecondary } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: SEO.siteUrl,
  applicationName: SEO.siteName,
  appleWebApp: { title: SEO.siteName },
  title: SEO.title,
  description: SEO.description,
  authors: [SEO.author],
  keywords: [
    "Motion Provider playground",
    "React animation playground",
    "HTML to React",
    "animation presets",
    "Web Animations API",
  ],
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
  manifest: "/favicon/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = { themeColor: SEO.themeColor };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={SEO.language}
      data-theme="dark"
      className={`${fontAnnotation.variable} ${fontPrimary.variable} ${fontSecondary.variable} scrollbar antialiased`}
    >
      <body className="font-primary">
        {children}
        <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
      </body>
    </html>
  );
}
