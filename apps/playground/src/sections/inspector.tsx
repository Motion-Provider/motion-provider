import { Button, Card, Chip, cn, Disclosure } from "@heroui/react";
import {
  Boxes,
  Dices,
  Gauge,
  Layers,
  RotateCcw,
  SendIcon,
  SlidersHorizontal,
  SquareDashed,
  Trash2,
  TrashIcon,
} from "lucide-react";
import { AnimationModeSelect } from "@/components/animation-mode-select";
import {
  MotionTiming,
  NumberSetting,
  StaggerLimits,
} from "@/components/motion-settings";
import {
  IconButton,
  OptionSelect,
  Range,
  SectionTitle,
  Segmented,
} from "../components/controls";
import { FILLS, ORDERS } from "../constants/motion.config";
import type { Layer, MotionSettings, Scope } from "../types/playground";

const scopes = [
  { id: "individual", label: "Individual" },
  { id: "batch", label: "Batch" },
] as const;

const pieceItems = [4, 9, 16, 25, 36, 49, 64].map((count) => ({
  id: String(count),
  label: `${Math.sqrt(count)} × ${Math.sqrt(count)}`,
}));

export function Inspector({
  scope,
  onScopeChange,
  layer,
  settings,
  assigned,
  onChange,
  onRemove,
  onReset,
  onRandomize,
  onRandomizeAll,
  canRandomizeAll,
  onResetAnimations,
  canResetAnimations,
}: {
  scope: Scope;
  onScopeChange: (scope: Scope) => void;
  layer?: Layer;
  settings?: MotionSettings;
  assigned: boolean;
  onChange: (patch: Partial<MotionSettings>) => void;
  onReset: () => void;
  onRemove: () => void;
  onRandomize: () => void;
  onRandomizeAll: () => void;
  canRandomizeAll: boolean;
  onResetAnimations: () => void;
  canResetAnimations: boolean;
}) {
  return (
    <Card
      aria-label="Motion settings"
      className="mp-panel lg:col-start-3 lg:row-[1/span_2]"
    >
      <SectionTitle
        icon={SlidersHorizontal}
        action={
          <IconButton
            icon={RotateCcw}
            label="Reset layer settings"
            onPress={onReset}
            isDisabled={!layer}
          />
        }
      >
        Motion settings
      </SectionTitle>

      <div
        className={cn(
          "flex shrink-0 flex-wrap items-center justify-between gap-2",
          "border-b border-stroke px-4 py-3",
        )}
      >
        <span className="text-sm text-muted">Replay</span>
        <Segmented
          label="Replay scope"
          items={scopes}
          value={scope}
          onChange={onScopeChange}
        />
        {scope === "batch" && (
          <>
            <Button
              size="sm"
              variant="outline"
              className="h-9 w-full rounded-md"
              isDisabled={!canRandomizeAll}
              onPress={onRandomizeAll}
            >
              <Layers size={16} className="text-accent-text" /> Randomize all
            </Button>
            <Button
              size="sm"
              variant="danger-soft"
              className="h-9 w-full rounded-md px-1.5 items-center justify-center flex"
              isDisabled={!canResetAnimations}
              onPress={onResetAnimations}
            >
              <TrashIcon className="size-4" />
              <span>Reset all animations</span>
            </Button>
          </>
        )}
      </div>

      {layer && settings ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stroke px-4 py-3.5">
            <code className="font-mono text-[13px] text-secondary-text">
              &lt;{layer.tag}&gt;
            </code>
            <Chip
              size="sm"
              variant="soft"
              color="accent"
              className="rounded-full bg-tint px-2 font-mono text-[12px] text-accent-text"
            >
              {layer.kind}
            </Chip>
          </div>

          <div className="scrollbar grid min-h-0 content-start gap-4 overflow-y-auto p-4">
            <AnimationModeSelect
              modes={settings.modes}
              onChange={(modes) => onChange({ modes })}
            />

            <div className="grid gap-3 border-t border-stroke pt-4">
              <h3 className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-muted uppercase">
                <Gauge size={14} /> Timing
              </h3>
              <MotionTiming settings={settings} onChange={onChange} />
            </div>

            {layer.kind !== "MotionContainer" && (
              <div className="grid gap-3 border-t border-stroke pt-4">
                <h3 className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-muted uppercase">
                  <Boxes size={14} />{" "}
                  {layer.kind === "MotionText"
                    ? "Text settings"
                    : layer.kind === "MotionImage"
                      ? "Image settings"
                      : "Sequence settings"}
                </h3>
                {layer.kind === "MotionText" && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-secondary-text">
                      Split by
                    </span>
                    <Segmented
                      label="Split text by"
                      value={settings.split}
                      items={[
                        { id: "words", label: "Words" },
                        { id: "chars", label: "Characters" },
                      ]}
                      onChange={(split) => onChange({ split })}
                    />
                  </div>
                )}

                {layer.kind === "MotionImage" && (
                  <div className="grid grid-cols-2 gap-2">
                    <OptionSelect
                      label="Tiles"
                      value={String(settings.pieces)}
                      items={pieceItems}
                      onChange={(count) => onChange({ pieces: Number(count) })}
                    />
                    <OptionSelect
                      label="Trigger"
                      value={settings.interaction}
                      items={[
                        { id: "auto", label: "Playback" },
                        { id: "hover", label: "Hover" },
                        { id: "click", label: "Click" },
                      ]}
                      onChange={(interaction) => onChange({ interaction })}
                    />
                  </div>
                )}

                <Range
                  label="Stagger"
                  max={0.4}
                  value={settings.stagger}
                  onChange={(stagger) => onChange({ stagger })}
                />
                <OptionSelect
                  label="Delay logic"
                  value={settings.order}
                  items={ORDERS}
                  onChange={(order) => onChange({ order })}
                />
              </div>
            )}

            <Disclosure className="border-t border-stroke pt-3">
              <Disclosure.Heading>
                <Disclosure.Trigger className="flex min-h-9 w-full items-center gap-2 rounded-md px-1 text-left text-sm font-medium">
                  Advanced settings
                  <Disclosure.Indicator />
                </Disclosure.Trigger>
              </Disclosure.Heading>
              <Disclosure.Content>
                <Disclosure.Body className="grid gap-4 px-0 pt-3 pb-1">
                  {layer.kind !== "MotionContainer" && (
                    <StaggerLimits settings={settings} onChange={onChange} />
                  )}
                  <NumberSetting
                    label="End delay (s)"
                    value={settings.endDelay}
                    min={-60}
                    max={60}
                    onChange={(endDelay) => onChange({ endDelay })}
                  />
                  <OptionSelect
                    label="Fill"
                    value={settings.fill}
                    items={FILLS}
                    onChange={(fill) => onChange({ fill })}
                  />
                </Disclosure.Body>
              </Disclosure.Content>
            </Disclosure>
          </div>
        </>
      ) : (
        <div
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12",
            "text-center text-sm text-muted",
          )}
        >
          <SquareDashed size={22} />
          <p>Select a layer to edit its motion.</p>
        </div>
      )}
      {(scope === "individual" || settings) && (
        <div className="mt-auto grid shrink-0 gap-2 border-t border-stroke p-4">
          {scope === "individual" && (
            <Button
              size="sm"
              className="h-9 rounded-md w-full"
              isDisabled={!settings}
              onPress={() => onChange({})}
            >
              <SendIcon /> Apply animation
            </Button>
          )}
          {layer && settings && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-9 flex-1 rounded-md text-sm"
                onPress={onRandomize}
              >
                <Dices size={16} className="text-accent-text" /> Randomize layer
              </Button>
              {assigned && (
                <IconButton
                  icon={Trash2}
                  label="Remove animation"
                  variant="outline"
                  className="h-9 rounded-md"
                  onPress={onRemove}
                />
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
