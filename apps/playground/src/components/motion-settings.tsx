import { Label, NumberField } from "@heroui/react";
import { transitions } from "motion-provider/catalog";
import { TIMING_SLIDER_MAX, TRANSITIONS } from "@/constants/motion.config";
import type { MotionSettings } from "@/types/playground";
import { OptionSelect, Range } from "./controls";

type SettingsProps = {
  settings: MotionSettings;
  onChange: (patch: Partial<MotionSettings>) => void;
};

export function MotionTiming({ settings, onChange }: SettingsProps) {
  return (
    <>
      <OptionSelect
        label="Transition"
        value={settings.transition}
        items={TRANSITIONS}
        onChange={(transition) =>
          onChange({ transition, duration: transitions[transition].duration })
        }
      />
      <Range
        label="Duration"
        max={TIMING_SLIDER_MAX}
        step={0.05}
        value={settings.duration}
        editable
        onChange={(duration) => onChange({ duration })}
      />
      <Range
        label="Delay"
        max={TIMING_SLIDER_MAX}
        step={0.05}
        value={settings.delay}
        editable
        onChange={(delay) => onChange({ delay })}
      />
    </>
  );
}

export function StaggerLimits({ settings, onChange }: SettingsProps) {
  return (
    <>
      <NumberSetting
        label="Max stagger delay (s)"
        value={settings.maxDelay}
        min={0}
        max={60}
        onChange={(maxDelay) => onChange({ maxDelay })}
      />
      <NumberSetting
        label="Stagger seed"
        value={settings.seed}
        min={-2147483648}
        max={2147483647}
        integer
        onChange={(seed) => onChange({ seed })}
      />
    </>
  );
}

export function NumberSetting({
  label,
  value,
  min,
  max,
  integer = false,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  integer?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <NumberField
      value={value}
      minValue={min}
      maxValue={max}
      step={integer ? 1 : 0.01}
      formatOptions={{
        maximumFractionDigits: integer ? 0 : 2,
        useGrouping: false,
      }}
      onChange={(next) => {
        if (Number.isFinite(next)) onChange(next);
      }}
      className="grid gap-2"
    >
      <Label className="text-sm font-medium text-secondary-text">{label}</Label>
      <NumberField.Group>
        <NumberField.Input className="w-full min-w-0" />
      </NumberField.Group>
    </NumberField>
  );
}
