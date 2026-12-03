import type React from "react";
import { createContext, use, useState } from "react";
import data from "@/constants/playground.data";
import type { PlaygroundId, PlaygroundState } from "@/types/playground.type";

const PlaygroundContext = createContext<PlaygroundState | undefined>(undefined);

export function usePlayground() {
  const ctx = use(PlaygroundContext);

  if (!ctx) {
    throw new Error("usePlayground must be used within a PlaygroundProvider");
  }

  return ctx;
}

const initialItem = data[0].id;

export function PlaygroundProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeItemId, setActiveItemId] = useState<PlaygroundId>(initialItem);

  return (
    <PlaygroundContext
      value={{
        activeItemId,
        setActiveItemId,
      }}
    >
      {children}
    </PlaygroundContext>
  );
}
