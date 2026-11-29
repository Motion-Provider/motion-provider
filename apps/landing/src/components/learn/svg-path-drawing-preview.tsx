import SvgPathDrawing from "@examples/learn/practicing-with-svgs/3";
import { Button, Popover } from "@heroui/react";
import { SlidersHorizontal } from "lucide-react";
import type { LearnDemoProps } from "@/constants/learn-demos.data";

export default function SvgPathDrawingPreview({ controller }: LearnDemoProps) {
  return (
    <SvgPathDrawing
      controller={controller}
      renderControls={(controls) => (
        <div className="self-start">
          <Popover>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Animation settings"
              className="size-10 rounded-full text-muted hover:text-accent motion-reduce:transition-none absolute top-4 right-4"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4" />
            </Button>
            <Popover.Content
              placement="bottom"
              className="w-72 max-w-[calc(100vw-2rem)] bg-glass-surface backdrop-blur-3xl"
            >
              <Popover.Dialog aria-label="Animation settings">
                {controls}
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        </div>
      )}
    />
  );
}
