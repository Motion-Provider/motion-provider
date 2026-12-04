import {
  Chip,
  CloseButton,
  Header,
  Label,
  ListBox,
  Select,
} from "@heroui/react";
import {
  Axis3d,
  Blend,
  Crop,
  Filter,
  Layers,
  Move,
  RotateCw,
  Scaling,
  Scan,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import { MotionContainer } from "motion-provider";
import { useState } from "react";
import { MAX_MODES, PRESETS } from "@/constants/motion.config";
import type { Preset } from "@/types/playground";

const modeSections = [
  { prefix: "clip", label: "Clip", icon: Crop },
  { prefix: "fade", label: "Fade", icon: Blend },
  { prefix: "filter", label: "Filter", icon: Filter },
  { prefix: "mask", label: "Mask", icon: Layers },
  { prefix: "rotat", label: "Rotate", icon: RotateCw },
  { prefix: "scale", label: "Scale", icon: ZoomIn },
  { prefix: "skew", label: "Skew", icon: Scaling },
  { prefix: "slide", label: "Slide", icon: Move },
  { prefix: "transform", label: "Transform", icon: Scan },
  { prefix: "translate3d", label: "Translate 3D", icon: Axis3d },
];

const groupedModes = [
  ...modeSections.map(({ prefix, label, icon }) => ({
    label,
    icon,
    modes: PRESETS.filter(({ id }) => id.startsWith(prefix)),
  })),
  {
    label: "Other effects",
    icon: Sparkles,
    modes: PRESETS.filter(
      ({ id }) => !modeSections.some(({ prefix }) => id.startsWith(prefix)),
    ),
  },
].filter(({ modes }) => modes.length > 0);

export function AnimationModeSelect({
  modes,
  onChange,
}: {
  modes: Preset[];
  onChange: (modes: Preset[]) => void;
}) {
  return (
    <div className="grid min-w-0 gap-3">
      <Select
        selectionMode="multiple"
        value={modes}
        onChange={(keys) => {
          const selectedModes = [
            ...modes.filter((mode) => keys.includes(mode)),
            ...PRESETS.filter(
              ({ id }) => keys.includes(id) && !modes.includes(id),
            ).map(({ id }) => id),
          ];
          if (selectedModes.length && selectedModes.length <= MAX_MODES)
            onChange(selectedModes);
        }}
        className="grid w-full gap-2"
      >
        <Label className="text-sm font-medium text-secondary-text">
          Animation modes ({modes.length}/{MAX_MODES})
        </Label>
        <Select.Trigger>
          <Select.Value className="min-w-0 flex-1 truncate">
            {() => "Choose modes"}
          </Select.Value>
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {groupedModes.map(({ label, icon: Icon, modes: options }) => (
              <ListBox.Section key={label} className="not-first:pt-3">
                <Header className="flex items-center gap-2 font-semibold">
                  <Icon size={14} strokeWidth={1.75} aria-hidden />
                  {label}
                </Header>
                {options.map(({ id, label }) => (
                  <ModeOption
                    key={id}
                    mode={id}
                    label={label}
                    isDisabled={
                      modes.includes(id)
                        ? modes.length === 1
                        : modes.length >= MAX_MODES
                    }
                  />
                ))}
              </ListBox.Section>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

      <fieldset
        className="flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
        aria-label="Selected animation modes"
      >
        {modes.map((mode) => {
          const label = PRESETS.find(({ id }) => id === mode)?.label ?? mode;
          return (
            <Chip
              key={mode}
              size="sm"
              variant="soft"
              color="accent"
              className="gap-0.5 rounded-full pl-2.5 pr-0.5"
            >
              {label}
              <CloseButton
                aria-label={`Remove ${label} mode`}
                className="size-6 border-none bg-transparent"
                isDisabled={modes.length === 1}
                onPress={() =>
                  onChange(
                    modes.filter((selectedMode) => selectedMode !== mode),
                  )
                }
              />
            </Chip>
          );
        })}
      </fieldset>
    </div>
  );
}

function ModeOption({
  mode,
  label,
  isDisabled,
}: {
  mode: Preset;
  label: string;
  isDisabled: boolean;
}) {
  const [trigger, setTrigger] = useState(true);

  const handleMouseEnter = () => setTrigger(true);
  const handleMouseLeave = () => setTrigger(false);

  return (
    <ListBox.Item
      id={mode}
      textValue={label}
      isDisabled={isDisabled}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="mp-animation-mode-option flex items-center justify-between gap-2 overflow-hidden"
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true">
          <MotionContainer
            animation={{
              mode: trigger ? mode : "default",
              transition: "gentle",
              duration: 1,
            }}
            controller={{ trigger }}
            className="size-3.5 text-accent-text"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="block size-full"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 2.5 23 21.5H1Z M12 8.5 17.8 18.5H6.2Z" />
            </svg>
          </MotionContainer>
        </span>
        <span>{label}</span>
      </div>
      <ListBox.ItemIndicator />
    </ListBox.Item>
  );
}
