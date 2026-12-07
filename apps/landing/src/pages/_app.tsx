import AppProvider from "@/providers/app.provider";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { GoogleAnalytics } from "@motion/analytics/next";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AppProvider>
      <Component {...pageProps} />
      <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
    </AppProvider>
  );
}
