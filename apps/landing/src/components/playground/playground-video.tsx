import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function trackProgress(video: HTMLVideoElement, fill: HTMLDivElement) {
  let frame: number | undefined;

  function update() {
    const { currentTime, duration } = video;
    const fraction =
      Number.isFinite(duration) && duration > 0
        ? Math.min(currentTime / duration, 1)
        : 0;
    fill.style.transform = `scaleX(${fraction})`;
  }

  function updateFrame() {
    update();
    frame = video.requestVideoFrameCallback(updateFrame);
  }

  video.addEventListener("timeupdate", update);
  if ("requestVideoFrameCallback" in video) {
    frame = video.requestVideoFrameCallback(updateFrame);
  }

  return () => {
    video.removeEventListener("timeupdate", update);
    if (frame !== undefined) video.cancelVideoFrameCallback(frame);
  };
}

export function PlaygroundVideo({
  active,
  visible,
  repeat,
  src,
  transitionDuration,
  onPlaying,
  onEnded,
  onError,
}: {
  active: boolean;
  visible: boolean;
  repeat: boolean;
  src: string;
  transitionDuration: number;
  onPlaying: () => void;
  onEnded: () => void;
  onError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [playbackBlocked, setPlaybackBlocked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const fill = progressRef.current;
    if (!active || !video || !fill) return;

    let disposed = false;
    if (video.currentTime > 0) video.currentTime = 0;
    const stopTracking = trackProgress(video, fill);

    const startPlayback = () => {
      void video.play().catch((error: unknown) => {
        if (
          !disposed &&
          !video.error &&
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          setPlaybackBlocked(true);
        }
      });
    };

    const resumeWhenVisible = () => {
      if (!document.hidden && video.paused && !video.ended) startPlayback();
    };

    startPlayback();
    document.addEventListener("visibilitychange", resumeWhenVisible);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", resumeWhenVisible);
      stopTracking();
      video.pause();
    };
  }, [active]);

  return (
    <>
      <video
        ref={videoRef}
        aria-hidden="true"
        tabIndex={-1}
        className={cn(
          "pointer-events-none absolute inset-0 size-full object-cover",
          "transition-opacity ease-out motion-safe:transition-[opacity,translate]",
          active ? "z-10" : "z-0",
          visible ? "opacity-100" : "opacity-0 motion-safe:translate-x-3",
        )}
        style={{ transitionDuration: `${transitionDuration}ms` }}
        disablePictureInPicture
        disableRemotePlayback
        draggable={false}
        loop={repeat}
        muted
        playsInline
        preload="auto"
        src={src}
        onPlaying={() => {
          if (!active) return;
          setPlaybackBlocked(false);
          onPlaying();
        }}
        onEnded={active ? onEnded : undefined}
        onError={onError}
      />
      {active && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 h-1 bg-black/30",
            playbackBlocked && "invisible",
          )}
        >
          <div
            ref={progressRef}
            className="size-full origin-left bg-accent"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      )}
      {active && playbackBlocked && (
        <p
          role="status"
          className="absolute inset-0 z-30 grid place-items-center bg-background text-sm text-muted"
        >
          Automatic video playback is unavailable.
        </p>
      )}
    </>
  );
}
