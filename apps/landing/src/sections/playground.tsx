import artwork from "@assets/assets/backgrounds/motion-provider-adventure-illustration.webp";
import {
  type IslandId,
  initialIslandSettings,
} from "@playground/features/islands/island-config";
import { IslandPreview } from "@playground/features/islands/island-preview";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { Motion, MotionText, useReducedMotion } from "motion-provider";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { islandPresets, playgroundUrl } from "@/constants/navigation.data";
import { cn } from "@/lib/utils";

const rotationSeconds = 7;
const progressAnimation = {
  initial: { scaleX: 0 },
  animate: { scaleX: 1 },
};
const previewStage =
  "h-72 min-h-0 flex-none overflow-hidden p-4 sm:h-[24rem] sm:px-10 lg:h-[25rem] [&>[role=img]]:max-w-52 sm:[&>[role=img]]:max-w-72";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export default function PlaygroundSection() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState<boolean>();
  const [visible, setVisible] = useState(false);
  const [hasOpenedPreview, setHasOpenedPreview] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [durations, setDurations] = useState<Partial<Record<IslandId, number>>>(
    {},
  );
  const previewRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const autoplayEnabled = autoplay ?? !reducedMotion;
  const rotating = autoplayEnabled && visible && pageVisible;
  const preset = islandPresets[index] ?? islandPresets[0];
  const settings = initialIslandSettings(preset.id);
  const duration = durations[preset.id] ?? settings.motion.duration;
  settings.motion.duration = duration;
  if (preset.id === "motion-image") settings.motion.stagger = 0.12;

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const inView = entries.some((entry) => entry.intersectionRatio >= 0.35);
        setVisible(inView);
        if (inView) setHasOpenedPreview(true);
      },
      { threshold: 0.35 },
    );
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!rotating) return;

    const timer = window.setTimeout(() => {
      setIndex((index + 1) % islandPresets.length);
    }, rotationSeconds * 1_000);
    return () => window.clearTimeout(timer);
  }, [index, rotating]);

  return (
    <section
      id="cta-playground"
      aria-labelledby="playground-title"
      className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="relative isolate overflow-hidden rounded-3xl border border-accent/25 bg-surface/75 shadow-[0_24px_100px_-36px_var(--accent)]">
        <Image
          alt=""
          src={artwork}
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-88 w-full mask-[linear-gradient(to_bottom,black,transparent)] object-cover object-[center_44%] opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-radial-[ellipse_at_top_right] from-accent/15 via-transparent to-transparent" />
        <header className="flex flex-wrap items-end justify-between gap-6 px-5 py-8 sm:px-9 sm:py-10 lg:px-12">
          <div>
            <p className="mb-3 font-secondary text-xs font-medium uppercase tracking-widest text-accent">
              Motion Playground
            </p>
            <MotionText
              id="playground-title"
              elementType="h2"
              animation={{ mode: ["fadeUp", "filterBlurIn"], duration: 0.55 }}
              config={{ duration: 0.07 }}
              wrapperClassName="text-4xl font-semibold tracking-tighter text-pretty text-foreground sm:text-6xl"
            >
              Make it move.
            </MotionText>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground/80 sm:text-base">
              Try a live preset, tweak its timing, then open the editor to make
              it your own.
            </p>
          </div>
          <a
            href={playgroundUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground no-underline hover:brightness-110",
              focusRing,
            )}
          >
            Open workspace
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </header>
        <div className="grid min-w-0 gap-3 p-3 pt-0 sm:p-5 sm:pt-0 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-4">
          <div className="rounded-2xl border border-border bg-background/70 p-3">
            <div className="flex items-center justify-between gap-2 px-2 pb-3">
              <h3 className="font-secondary text-xs font-medium uppercase tracking-widest text-muted">
                Island presets
              </h3>
              <button
                type="button"
                aria-label={
                  autoplayEnabled ? "Pause preset tour" : "Start preset tour"
                }
                title={
                  autoplayEnabled ? "Pause preset tour" : "Start preset tour"
                }
                onClick={() => setAutoplay(!autoplayEnabled)}
                className={cn(
                  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-foreground hover:border-accent/50",
                  focusRing,
                )}
              >
                {autoplayEnabled ? (
                  <Pause aria-hidden="true" className="size-4" />
                ) : (
                  <Play aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
              {islandPresets.map(({ id, label, description }, optionIndex) => (
                <li key={id} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={index === optionIndex}
                    onClick={() => {
                      setAutoplay(false);
                      setIndex(optionIndex);
                    }}
                    className={cn(
                      "relative block h-full w-full cursor-pointer rounded-xl border border-transparent px-2.5 py-2 text-left hover:bg-surface-secondary/70 sm:px-3",
                      "aria-pressed:border-accent/40 aria-pressed:bg-accent/10 aria-pressed:text-accent",
                      focusRing,
                    )}
                  >
                    <span className="block wrap-anywhere font-secondary text-xs font-semibold sm:text-sm">
                      {label}
                    </span>
                    <span className="mt-0.5 hidden text-xs leading-snug text-muted lg:block">
                      {description}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div
            ref={previewRef}
            className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background/90 [--grid:color-mix(in_oklab,var(--border)_60%,transparent)] [--tint:color-mix(in_oklab,var(--accent)_15%,var(--background))]"
          >
            <div aria-hidden="true" className="h-0.75 bg-accent/10">
              {rotating && (
                <Motion
                  key={preset.id}
                  definition={progressAnimation}
                  timing={{ duration: rotationSeconds, easing: "linear" }}
                  controller={{ trigger: true }}
                  className="h-full origin-left bg-accent"
                />
              )}
            </div>
            {hasOpenedPreview ? (
              <IslandPreview
                key={`${preset.id}-${duration}`}
                id={preset.id}
                settings={settings}
                stageClassName={previewStage}
                onInteract={() => setAutoplay(false)}
              />
            ) : (
              <div aria-hidden="true">
                <div className="min-h-14 border-b border-border" />
                <div
                  className={cn(
                    previewStage,
                    "bg-radial from-surface to-background",
                  )}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-border px-4 py-4 sm:px-6">
              <label className="flex w-full min-w-0 items-center gap-2.5 text-xs text-muted sm:max-w-80 sm:flex-1">
                Duration
                <input
                  className="min-w-0 flex-1 cursor-pointer accent-accent"
                  type="range"
                  min={0.2}
                  max={2}
                  step={0.05}
                  value={duration}
                  aria-valuetext={`${duration} seconds`}
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    setDurations((current) => ({
                      ...current,
                      [preset.id]: value,
                    }));
                    setAutoplay(false);
                  }}
                />
                <span
                  aria-hidden="true"
                  className="w-12 shrink-0 text-right font-secondary tabular-nums"
                >
                  {duration.toFixed(2)} s
                </span>
              </label>
              <a
                href={`${playgroundUrl}/islands/${preset.id}`}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-md text-xs font-semibold text-accent no-underline hover:underline sm:ml-0",
                  focusRing,
                )}
              >
                Edit in Playground
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
