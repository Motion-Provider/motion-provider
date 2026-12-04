import { SeoHead } from "@/components/seo-head";
import DxComparisonSection from "@/sections/dx-comparison";
import EngineDiagramSection from "@/sections/engine-diagram";
import FaqSection from "@/sections/faq";
import GallerySection from "@/sections/gallery";
import HeroSection from "@/sections/hero";
import LearnSection from "@/sections/learn";
import MetricsSection from "@/sections/metrics";
import PlaygroundSection from "@/sections/playground";
import PyramidSection from "@/sections/pyramid";
import ShowcaseSection from "@/sections/showcase";
import TrustSignals from "@/sections/trust-signals";

export default function Home() {
  return (
    <>
      <SeoHead />
      <HeroSection />
      <TrustSignals />
      <DxComparisonSection />
      <LearnSection />
      <PlaygroundSection />
      <PyramidSection />
      <ShowcaseSection />
      <EngineDiagramSection />
      <MetricsSection />
      <FaqSection />
      <GallerySection />
    </>
  );
}
