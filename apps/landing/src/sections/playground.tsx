import { PlaygroundHeader } from "@/components/playground/playground-header";
import { PlaygroundTabs } from "@/components/playground/playground-tabs";
import { PlaygroundThumb } from "@/components/playground/playground-thumb";
import { PlaygroundProvider } from "@/providers/playground.provider";

export default function PlaygroundSection() {
  return (
    <section
      id="cta-playground"
      aria-labelledby="playground-title"
      className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 flex gap-2 items-center justify-between h-[80vh]"
    >
      <PlaygroundProvider>
        <div className="w-1/2 h-full flex flex-col gap-8 justify-between">
          <PlaygroundHeader />
          <PlaygroundTabs />
        </div>
        <div className="h-80 w-full">
          <PlaygroundThumb />
        </div>
      </PlaygroundProvider>
    </section>
  );
}
