import { Tabs } from "@heroui/react";
import { PauseIcon, PlayIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { playgroundTopics } from "../../constants/playground-topics.data";
import {
  usePlaygroundDispatch,
  usePlaygroundRotationEnabled,
  usePlaygroundTopic,
} from "./playground.provider";

export function PlaygroundTabs({ children }: { children: ReactNode }) {
  const { id } = usePlaygroundTopic();
  const dispatch = usePlaygroundDispatch();

  return (
    <Tabs
      className="grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-10 xl:gap-14"
      variant="primary"
      selectedKey={id}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        const index = playgroundTopics.findIndex((topic) => topic.id === key);
        if (index >= 0) dispatch({ type: "select", index });
      }}
    >
      {children}
    </Tabs>
  );
}

export function PlaygroundTopics() {
  const dispatch = usePlaygroundDispatch();

  return (
    <div className="flex min-w-0 flex-col gap-5 sm:gap-7">
      <PlaygroundCopy />
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Tabs.ListContainer className="min-w-0 flex-1 bg-transparent">
          <Tabs.List
            aria-label="Playground video topics"
            className="lg:grid lg:w-full! lg:grid-cols-4"
          >
            {playgroundTopics.map(({ id, label, icon: Icon }, index) => (
              <Tabs.Tab
                key={id}
                id={id}
                className="min-h-10 min-w-0 gap-1.5 px-2 text-xs lg:gap-1 lg:px-0.5 xl:gap-1.5 xl:px-1 xl:text-sm"
                onPress={() =>
                  dispatch({ type: "setRotation", enabled: false })
                }
              >
                {index > 0 && <Tabs.Separator />}
                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 lg:size-3.5 xl:size-5"
                />
                <span className="whitespace-nowrap lg:whitespace-normal">
                  {label}
                </span>
                <Tabs.Indicator className="bg-surface/50" />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <RotationToggle />
      </div>
    </div>
  );
}

function PlaygroundCopy() {
  const { id: activeId } = usePlaygroundTopic();

  return (
    <header className="grid">
      {/* The longest topic sets the copy height so switching tabs keeps the media in place. */}
      {playgroundTopics.map(({ id, title, description }) => {
        const selected = id === activeId;
        return (
          <div
            key={id}
            className={cn(
              "col-start-1 row-start-1 self-end lg:self-center",
              !selected && "invisible",
            )}
          >
            <h2
              id={selected ? "playground-title" : undefined}
              className="text-3xl leading-[1.08] font-semibold tracking-tighter text-pretty sm:text-5xl lg:text-[clamp(2.5rem,4vw,3.5rem)]"
            >
              {title}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-pretty text-muted sm:text-base">
              {description}
            </p>
          </div>
        );
      })}
    </header>
  );
}

function RotationToggle() {
  const enabled = usePlaygroundRotationEnabled();
  const dispatch = usePlaygroundDispatch();
  const label = enabled ? "Pause topic rotation" : "Start topic rotation";
  const Icon = enabled ? PauseIcon : PlayIcon;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => dispatch({ type: "setRotation", enabled: !enabled })}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-surface text-foreground hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
