import { PlaygroundHeader } from "@/components/playground/playground-header";
import { PlaygroundTabs } from "@/components/playground/playground-tabs";
import { PlaygroundThumb } from "@/components/playground/playground-thumb";
import { PlaygroundProvider } from "@/providers/playground.provider";

export default function PlaygroundSection() {
  return (
    <section
      id="cta-playground"
      aria-labelledby="playground-title"
      className="mx-auto grid w-full max-w-7xl scroll-mt-24 grid-cols-1 items-center gap-8 px-6 py-12 sm:gap-10 sm:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12 lg:px-8 lg:py-24"
    >
      <PlaygroundProvider>
        <div className="flex w-full min-w-0 max-w-2xl flex-col gap-6 justify-self-center sm:gap-8">
          <PlaygroundHeader />
          <PlaygroundTabs />
        </div>
        <div className="w-full min-w-0 max-w-2xl justify-self-center">
          <PlaygroundThumb />
        </div>
      </PlaygroundProvider>
    </section>
  );
}
