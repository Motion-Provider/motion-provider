import { useEffect, useState } from "react";
import playgroundData from "@/constants/playground.data";
import { usePlayground } from "@/providers/playground.provider";
import type { PlaygroundId } from "@/types/playground.type";
import { PlaygroundVideo } from "./playground-video";
import { PlaygroundVideoLoader } from "./playground-video-loader";

const transitionDuration = 240;

function getNextItemId(
  activeItemId: PlaygroundId,
  unavailableItems: ReadonlySet<PlaygroundId>,
) {
  const activeIndex = playgroundData.findIndex(({ id }) => id === activeItemId);

  for (let offset = 1; offset < playgroundData.length; offset++) {
    const item = playgroundData[(activeIndex + offset) % playgroundData.length];
    if (item && !unavailableItems.has(item.id)) return item.id;
  }
}

function canPreloadNextVideo() {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return (
    !connection?.saveData &&
    connection?.effectiveType !== "2g" &&
    connection?.effectiveType !== "slow-2g"
  );
}

export function PlaygroundCarousel() {
  const { activeItemId, setActiveItemId } = usePlayground();
  const [unavailableItems, setUnavailableItems] = useState(
    () => new Set<PlaygroundId>(),
  );
  const [display, setDisplay] = useState<{
    currentId?: PlaygroundId;
    previousId?: PlaygroundId;
  }>({});

  const nextId = getNextItemId(activeItemId, unavailableItems);
  const activeIsUnavailable = unavailableItems.has(activeItemId);
  const activeIsShowing = display.currentId === activeItemId;
  const hasVisibleVideo =
    display.currentId && !unavailableItems.has(display.currentId);
  const outgoingId = activeIsShowing ? display.previousId : display.currentId;
  const preloadId =
    activeIsShowing && canPreloadNextVideo() ? nextId : undefined;

  useEffect(() => {
    if (!display.previousId) return;

    const timeout = window.setTimeout(() => {
      setDisplay((current) =>
        current === display ? { currentId: current.currentId } : current,
      );
    }, transitionDuration);

    return () => window.clearTimeout(timeout);
  }, [display]);

  useEffect(() => {
    if (activeIsUnavailable && nextId) {
      setActiveItemId((id) => (id === activeItemId ? nextId : id));
    }
  }, [activeIsUnavailable, activeItemId, nextId, setActiveItemId]);

  return (
    <>
      {!hasVisibleVideo && <PlaygroundVideoLoader />}
      {playgroundData
        .filter(
          ({ id }) =>
            !unavailableItems.has(id) &&
            (id === activeItemId || id === outgoingId || id === preloadId),
        )
        .map((item) => (
          <PlaygroundVideo
            key={item.id}
            active={item.id === activeItemId}
            visible={
              item.id === outgoingId ||
              (item.id === activeItemId && activeIsShowing)
            }
            repeat={!nextId}
            src={item.videoSrc}
            transitionDuration={transitionDuration}
            onPlaying={() => {
              setDisplay((current) =>
                current.currentId === item.id
                  ? current
                  : { currentId: item.id, previousId: current.currentId },
              );
            }}
            onEnded={() => {
              if (nextId) {
                setActiveItemId((id) => (id === item.id ? nextId : id));
              }
            }}
            onError={() => {
              setUnavailableItems((current) => new Set(current).add(item.id));
            }}
          />
        ))}
      {activeIsUnavailable && !nextId && (
        <p
          role="status"
          className="absolute inset-0 z-30 grid place-items-center bg-background text-sm text-muted"
        >
          Playground previews are unavailable.
        </p>
      )}
    </>
  );
}
