"use client";

import { Button, cn } from "@heroui/react";
import { Monitor, Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import {
  Motion,
  MotionChain,
  MotionContainer,
  MotionImage,
  MotionLink,
  MotionText,
  useController,
} from "motion-provider";
import { useState } from "react";
import { IconButton } from "../../components/controls";
import type { IslandId, IslandSettings } from "./island-config";
import {
  chainStyle,
  exampleFor,
  imageStyle,
  linkStyle,
  objectStyle,
  ringPosition,
  ringStyle,
  textStyle,
} from "./island-example";

function PreviewHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[color:var(--stroke,var(--border))] px-4 py-2">
      <h2 className="flex items-center gap-2.5 text-sm font-semibold">
        <Monitor
          size={17}
          strokeWidth={1.7}
          className="text-muted"
          aria-hidden
        />
        Live preview
      </h2>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

const stageClass = cn(
  "scrollbar grid min-h-64 flex-1 place-items-center-safe overflow-auto p-5 sm:p-8 lg:min-h-0",
  "bg-[radial-gradient(ellipse_at_center,var(--tint),transparent_70%),radial-gradient(var(--grid)_1px,transparent_1px)] bg-size-[100%_100%,18px_18px]",
);

function ImageStatus({ children }: { children: string }) {
  return (
    <p className="grid size-full place-items-center bg-surface-secondary p-4 text-center text-sm text-muted">
      {children}
    </p>
  );
}

function LinkDemo({
  settings,
  onInteract,
}: {
  settings: IslandSettings;
  onInteract?: () => void;
}) {
  const [view, setView] = useState<"overview" | "details">("overview");
  const controller = useController();
  const { animation } = exampleFor(settings);
  const isOverview = view === "overview";
  const next = isOverview ? "details" : "overview";

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[color:var(--stroke,var(--border))] bg-surface shadow-lg">
      <div
        className="flex items-center gap-2 border-b border-[color:var(--stroke,var(--border))] px-4 py-3 font-mono text-xs text-muted"
        aria-hidden
      >
        <span className="size-2 rounded-full bg-accent" />/{view}
      </div>
      <div className="grid min-h-48 content-center justify-items-center gap-4 px-5 py-6 text-center">
        <div aria-live="polite">
          <MotionContainer
            key={view}
            controller={{ controls: controller, trigger: true }}
            animation={animation}
            elementType="h3"
            className="max-w-full wrap-anywhere text-3xl font-semibold tracking-tight"
          >
            {isOverview ? settings.from : settings.to}
          </MotionContainer>
        </div>
        <MotionLink
          href={`#${next}`}
          controller={controller}
          onClick={onInteract}
          timer={settings.wait * 1000}
          navigate={() => {
            controller.reset();
            void controller.play();
            setView(next);
          }}
          style={linkStyle}
          className="transition-colors hover:bg-default"
        >
          {isOverview ? settings.linkLabel || "Continue" : "Go back"}
        </MotionLink>
      </div>
    </div>
  );
}

export function IslandPreview({
  id,
  settings,
  stageClassName,
  onInteract,
}: {
  id: IslandId;
  settings: IslandSettings;
  stageClassName?: string;
  onInteract?: () => void;
}) {
  const controller = useController();
  const playback = { trigger: true, controls: controller };
  const [paused, setPaused] = useState(false);
  const [reveal, setReveal] = useState(0);
  const [failedImage, setFailedImage] = useState<number>();
  const example = exampleFor(settings);
  const {
    animation,
    stagger,
    textConfig,
    image,
    timing,
    definition,
    bodyStyle,
  } = example;
  const interactive = id === "motion-image" && !!image.fn;

  const hasContent =
    id === "motion-text"
      ? !!(settings.heading.trim() || settings.body.trim())
      : id !== "motion-image" || !!image.img;

  function replay() {
    onInteract?.();
    if (interactive) {
      setReveal((current) => current + 1);
      return;
    }
    controller.reset();
    void controller.play();
    setPaused(false);
  }

  return (
    <>
      <PreviewHeader>
        {id !== "motion-link" && (
          <>
            {!interactive && (
              <>
                <IconButton
                  icon={paused ? Play : Pause}
                  label={paused ? "Resume animation" : "Pause animation"}
                  isDisabled={!hasContent}
                  onPress={() => {
                    onInteract?.();
                    if (paused) void controller.play();
                    else controller.pause();
                    setPaused(!paused);
                  }}
                />
                <IconButton
                  icon={Undo2}
                  label="Reverse animation"
                  isDisabled={!hasContent}
                  onPress={() => {
                    onInteract?.();
                    void controller.reverse();
                    setPaused(false);
                  }}
                />
              </>
            )}
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              isDisabled={!hasContent}
              onPress={replay}
            >
              <RotateCcw size={15} aria-hidden />
              {interactive ? "Reset reveal" : "Replay"}
            </Button>
          </>
        )}
      </PreviewHeader>
      <div className={cn(stageClass, stageClassName)}>
        {id === "motion-text" &&
          (hasContent ? (
            <div className="w-full max-w-xl wrap-anywhere">
              {settings.heading.trim() && (
                <MotionText
                  elementType="h3"
                  style={textStyle}
                  animation={animation}
                  config={textConfig}
                  controller={playback}
                >
                  {settings.heading}
                </MotionText>
              )}
              {settings.body.trim() && (
                <MotionText
                  elementType="p"
                  style={bodyStyle}
                  animation={animation}
                  config={textConfig}
                  controller={playback}
                >
                  {settings.body}
                </MotionText>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted">
              Type a headline or some body text to start.
            </p>
          ))}
        {id === "motion-chain" && (
          <div
            style={chainStyle}
            role="img"
            aria-label={`${settings.count} animated rings`}
          >
            <MotionChain
              animation={animation}
              config={stagger}
              style={ringPosition}
              controller={playback}
            >
              {Array.from({ length: settings.count }, (_, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: The index identifies each concentric ring.
                <div key={index} style={ringStyle(index, settings)} />
              ))}
            </MotionChain>
          </div>
        )}
        {id === "motion-container" && (
          <MotionContainer
            animation={animation}
            style={objectStyle(settings)}
            controller={playback}
          >
            {settings.label}
          </MotionContainer>
        )}
        {id === "motion" && (
          <Motion
            definition={definition}
            timing={timing}
            style={objectStyle(settings)}
            controller={playback}
          >
            {settings.label}
          </Motion>
        )}
        {id === "motion-image" &&
          (image.img ? (
            <div className="grid w-full max-w-2xl gap-3 text-center">
              <MotionImage
                key={reveal}
                animation={animation}
                config={image}
                alt={settings.alt}
                style={imageStyle}
                controller={interactive ? undefined : playback}
                onError={() => setFailedImage(reveal)}
                fallback={
                  <ImageStatus>
                    {failedImage === reveal
                      ? "This image could not be loaded."
                      : "Loading image…"}
                  </ImageStatus>
                }
              />
              {interactive && (
                <p className="text-sm text-muted">
                  {image.fn === "hover"
                    ? "Move your pointer over the image to reveal the tiles."
                    : "Click the image to reveal the tiles."}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted">
              Enter an image URL to preview the tiles.
            </p>
          ))}
        {id === "motion-link" && (
          <LinkDemo settings={settings} onInteract={onInteract} />
        )}
      </div>
    </>
  );
}
