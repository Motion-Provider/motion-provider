import playgroundData from "@/constants/playground.data";
import { usePlayground } from "@/providers/playground.provider";
import type { PlaygroundId } from "@/types/playground.type";
import { Tab } from "../ui/tab";

export function PlaygroundTabs() {
  const { activeItemId, setActiveItemId } = usePlayground();

  return (
    <div className="flex flex-col gap-2">
      {playgroundData.flatMap((item) => {
        const isActive = activeItemId === item.id;
        return (
          <Tab<PlaygroundId>
            key={item.id}
            isActive={isActive}
            onSelect={setActiveItemId}
            {...item}
          />
        );
      })}
    </div>
  );
}
