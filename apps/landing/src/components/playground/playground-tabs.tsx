import playgroundData from "@/constants/playground.data";
import { usePlayground } from "@/providers/playground.provider";
import type { PlaygroundId } from "@/types/playground.type";
import { Tab } from "../ui/tab";

export function PlaygroundTabs() {
  const { activeItemId, setActiveItemId } = usePlayground();

  return (
    <div className="grid grid-cols-1 gap-2 min-[320px]:grid-cols-2 lg:grid-cols-1">
      {playgroundData.flatMap((item) => {
        const isActive = activeItemId === item.id;
        return (
          <Tab<PlaygroundId>
            key={item.id}
            isActive={isActive}
            onSelect={setActiveItemId}
            className="max-sm:gap-1.5 max-sm:px-2"
            buttonIconClassName="md:block hidden"
            {...item}
          />
        );
      })}
    </div>
  );
}
