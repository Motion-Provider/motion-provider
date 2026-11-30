import { PlaygroundProvider } from "@/components/playground/playground.provider";
import { PlaygroundStage } from "@/components/playground/playground-stage";
import {
  PlaygroundTabs,
  PlaygroundTopics,
} from "@/components/playground/playground-topics";

export default function PlaygroundSection() {
  return (
    <section
      id="cta-playground"
      aria-labelledby="playground-title"
      className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 text-left sm:px-6 sm:py-24"
    >
      <PlaygroundProvider>
        <PlaygroundTabs>
          <PlaygroundTopics />
          <PlaygroundStage />
        </PlaygroundTabs>
      </PlaygroundProvider>
    </section>
  );
}
