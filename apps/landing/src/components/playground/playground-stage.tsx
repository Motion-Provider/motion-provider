import { Tabs } from "@heroui/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PlaygroundTopic } from "../../constants/playground-topics.data";
import {
  usePlaygroundDispatch,
  usePlaygroundRotationEnabled,
  usePlaygroundTopic,
} from "./playground.provider";

const ROTATION_MS = 7_000;
const VISIBLE_THRESHOLD = 0.35;

export function PlaygroundStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [mediaReady, setMediaReady] = useState(false);

  const topic = usePlaygroundTopic();
  const rotationEnabled = usePlaygroundRotationEnabled();
  const dispatch = usePlaygroundDispatch();

  useEffect(() => {
    const stage = stageRef.current;
    const progress = progressRef.current;
    if (!stage || !progress) return;

    let inView = false;
    let timer: number | undefined;
    let animation: Animation | undefined;

    function stopRotation() {
      window.clearTimeout(timer);
      timer = undefined;
      animation?.cancel();
      animation = undefined;
    }

    const syncRotation = () => {
      if (!inView || document.hidden || !rotationEnabled) {
        stopRotation();
        return;
      }

      if (timer !== undefined) return;

      animation = progress.animate(
        { transform: ["scaleX(0)", "scaleX(1)"] },
        { duration: ROTATION_MS, fill: "forwards" },
      );

      timer = window.setTimeout(() => {
        stopRotation();

        if (inView && !document.hidden) dispatch({ type: "advance" });

        syncRotation();
      }, ROTATION_MS);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = (entry?.intersectionRatio ?? 0) >= VISIBLE_THRESHOLD;
        if (inView) setMediaReady(true);
        syncRotation();
      },
      { threshold: VISIBLE_THRESHOLD },
    );
    observer.observe(stage);
    document.addEventListener("visibilitychange", syncRotation);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncRotation);
      stopRotation();
    };
  }, [dispatch, rotationEnabled]);

  return (
    <div
      ref={stageRef}
      className="relative aspect-video min-w-0 overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <Tabs.Panel id={topic.id} className="m-0 h-full p-0">
        {mediaReady && <PlaygroundMedia key={topic.id} topic={topic} />}
      </Tabs.Panel>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.75 origin-left bg-accent transform-[scaleX(0)]"
      />
    </div>
  );
}

function PlaygroundMedia({ topic }: { topic: PlaygroundTopic }) {
  const dispatch = usePlaygroundDispatch();

  if (topic.videoSrc) {
    return (
      // biome-ignore lint/a11y/useMediaCaption: Videos render a caption track when one is supplied.
      <video
        aria-label={topic.title}
        className="size-full bg-background object-contain"
        controls
        playsInline
        preload="none"
        src={topic.videoSrc}
        poster={topic.poster}
        onPlay={() => dispatch({ type: "setRotation", enabled: false })}
      >
        {topic.captionsSrc && (
          <track
            kind="captions"
            src={topic.captionsSrc}
            srcLang="en"
            label="English"
          />
        )}
      </video>
    );
  }

  if (!topic.poster) return null;

  return (
    <Image
      src={topic.poster}
      alt=""
      fill
      sizes="(min-width: 80rem) 45rem, (min-width: 64rem) 60vw, 100vw"
      className="object-contain"
    />
  );
}
