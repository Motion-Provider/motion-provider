import {
  Button,
  Disclosure,
  Input,
  Label,
  TextArea,
  TextField,
} from "@heroui/react";
import { Settings2, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { AnimationModeSelect } from "@/components/animation-mode-select";
import { OptionSelect, Range, SectionTitle } from "@/components/controls";
import { MotionTiming, StaggerLimits } from "@/components/motion-settings";
import { ORDERS } from "@/constants/motion.config";
import type { MotionSettings } from "@/types/playground";
import {
  ISLANDS,
  type IslandId,
  type IslandSettings,
  SAMPLE_IMAGES,
} from "./island-config";

function ContentField({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <TextField value={value} onChange={onChange} className="grid min-w-0 gap-2">
      <Label className="text-sm font-medium text-secondary-text">{label}</Label>
      {rows ? (
        <TextArea rows={rows} className="w-full resize-y" />
      ) : (
        <Input className="w-full" />
      )}
    </TextField>
  );
}

function ControlGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="grid min-w-0 gap-4 border-t border-stroke p-4 first:border-t-0">
      <h3 className="text-sm font-semibold">{label}</h3>
      {children}
    </section>
  );
}

const splitOptions = [
  { id: "words", label: "Words" },
  { id: "chars", label: "Characters" },
] as const;
const interactionOptions = [
  { id: "auto", label: "On load" },
  { id: "hover", label: "On hover" },
  { id: "click", label: "On click" },
] as const;
const shapeOptions = [
  { id: "round", label: "Circle" },
  { id: "square", label: "Rounded square" },
] as const;
const axisOptions = [
  { id: "vertical", label: "Vertical" },
  { id: "horizontal", label: "Horizontal" },
] as const;
const gridOptions = [4, 9, 16, 25, 36, 49, 64, 81, 100, 144].map((tiles) => {
  const side = Math.sqrt(tiles);
  return { id: String(tiles), label: `${side} × ${side}` };
});

const countFormat = (value: number) => String(value);
const pixels = (value: number) => `${value} px`;
const percent = (value: number) => `${value}%`;

type IslandControlProps = {
  id: IslandId;
  settings: IslandSettings;
  onMotionChange: (patch: Partial<MotionSettings>) => void;
};

export function IslandContentSettings({
  id,
  settings,
  onChange,
  onMotionChange: changeMotion,
  onReset,
  exportAction,
}: IslandControlProps & {
  onChange: (patch: Partial<IslandSettings>) => void;
  onReset: () => void;
  exportAction: ReactNode;
}) {
  const { motion } = settings;
  const { name, description, image } = ISLANDS[id];
  const object = id === "motion-container" || id === "motion";
  const hasTint = object || id === "motion-chain";

  return (
    <section className="mp-panel flex min-h-0 flex-col lg:col-start-1 lg:row-[1/span_2]">
      <SectionTitle
        icon={Settings2}
        action={
          <Button
            size="sm"
            variant="ghost"
            className="rounded-full text-muted"
            onPress={onReset}
          >
            Reset
          </Button>
        }
      >
        Island settings
      </SectionTitle>
      <div className="scrollbar min-h-0 flex-1 lg:overflow-y-auto">
        <div
          className="grid gap-1 bg-cover bg-center px-4 py-3"
          style={{
            backgroundImage: `linear-gradient(90deg, color-mix(in oklab, var(--surface) 92%, transparent), color-mix(in oklab, var(--surface) 68%, transparent)), url("${image.src}")`,
          }}
        >
          <h3 className="text-base font-semibold tracking-tight">{name}</h3>
          <p className="text-sm leading-snug text-secondary-text">
            {description}
          </p>
        </div>
        <ControlGroup label={id === "motion-link" ? "Navigation" : "Content"}>
          {id === "motion-text" && (
            <>
              <ContentField
                label="Headline"
                value={settings.heading}
                onChange={(heading) => onChange({ heading })}
              />
              <ContentField
                label="Body text"
                rows={3}
                value={settings.body}
                onChange={(body) => onChange({ body })}
              />
              <OptionSelect
                label="Split text by"
                value={motion.split}
                items={splitOptions}
                onChange={(split) => changeMotion({ split })}
              />
              <Range
                label="Body size"
                min={12}
                max={36}
                step={1}
                format={pixels}
                value={settings.textSize}
                onChange={(textSize) => onChange({ textSize })}
              />
              <Range
                label="Token spacing"
                max={12}
                step={1}
                format={pixels}
                value={settings.textSpacing}
                onChange={(textSpacing) => onChange({ textSpacing })}
              />
            </>
          )}
          {id === "motion-chain" && (
            <Range
              label="Ring count"
              min={2}
              max={24}
              step={1}
              format={countFormat}
              value={settings.count}
              onChange={(count) => onChange({ count })}
            />
          )}
          {object && (
            <>
              <ContentField
                label="Label"
                value={settings.label}
                onChange={(label) => onChange({ label })}
              />
              <OptionSelect
                label="Shape"
                value={settings.shape}
                items={shapeOptions}
                onChange={(shape) => onChange({ shape })}
              />
            </>
          )}
          {hasTint && (
            <label className="flex items-center justify-between gap-3 text-sm font-medium text-secondary-text">
              {object ? "Background color" : "Ring color"}
              <input
                type="color"
                value={settings.tint}
                onChange={(event) => onChange({ tint: event.target.value })}
                className="h-8 w-12 cursor-pointer rounded-md border border-stroke bg-inset p-1"
              />
            </label>
          )}
          {id === "motion-image" && (
            <>
              <ContentField
                label="Image URL"
                value={settings.image.isSample ? "" : settings.image.src}
                onChange={(src) =>
                  onChange({ image: { src, isSample: false } })
                }
              />
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_IMAGES.map(({ src, alt }) => (
                  <Button
                    key={src}
                    size="sm"
                    variant="outline"
                    onPress={() =>
                      onChange({ image: { src, isSample: true }, alt })
                    }
                    className="rounded-full"
                    aria-pressed={
                      settings.image.isSample && settings.image.src === src
                    }
                  >
                    {alt}
                  </Button>
                ))}
              </div>
              <ContentField
                label="Alt text"
                value={settings.alt}
                onChange={(alt) => onChange({ alt })}
              />
              <OptionSelect
                label="Reveal"
                value={motion.interaction}
                items={interactionOptions}
                onChange={(interaction) => changeMotion({ interaction })}
              />
            </>
          )}
          {id === "motion-image" && (
            <OptionSelect
              label="Tile grid"
              value={String(motion.pieces)}
              items={gridOptions}
              onChange={(pieces) => changeMotion({ pieces: Number(pieces) })}
            />
          )}
          {id === "motion-link" && (
            <>
              <ContentField
                label="Starting view"
                value={settings.from}
                onChange={(from) => onChange({ from })}
              />
              <ContentField
                label="Destination view"
                value={settings.to}
                onChange={(to) => onChange({ to })}
              />
              <ContentField
                label="Link label"
                value={settings.linkLabel}
                onChange={(linkLabel) => onChange({ linkLabel })}
              />
              <Range
                label="Minimum exit wait"
                max={3}
                step={0.1}
                value={settings.wait}
                onChange={(wait) => onChange({ wait })}
              />
            </>
          )}
        </ControlGroup>
        {id === "motion" && (
          <ControlGroup label="Starting values">
            <OptionSelect
              label="Axis"
              value={settings.axis}
              items={axisOptions}
              onChange={(axis) => onChange({ axis })}
            />
            <Range
              label="Offset"
              min={-150}
              max={150}
              step={1}
              format={pixels}
              value={settings.offset}
              onChange={(offset) => onChange({ offset })}
            />
            <Range
              label="Scale"
              min={25}
              max={150}
              step={1}
              format={percent}
              value={settings.scale}
              onChange={(scale) => onChange({ scale })}
            />
            <Range
              label="Opacity"
              max={100}
              step={1}
              format={percent}
              value={settings.opacity}
              onChange={(opacity) => onChange({ opacity })}
            />
          </ControlGroup>
        )}
      </div>
      <div className="mt-auto shrink-0 border-t border-stroke p-4">
        {exportAction}
      </div>
    </section>
  );
}

export function IslandMotionSettings({
  id,
  settings: { motion },
  onMotionChange: changeMotion,
  onRandomize,
}: IslandControlProps & {
  onRandomize: () => void;
}) {
  const stagger =
    id === "motion-text" || id === "motion-chain" || id === "motion-image";

  return (
    <section className="mp-panel flex min-h-0 flex-col lg:col-start-3 lg:row-[1/span_2]">
      <SectionTitle icon={SlidersHorizontal}>Motion settings</SectionTitle>
      <div className="scrollbar min-h-0 lg:overflow-y-auto">
        {id !== "motion" && (
          <ControlGroup label="Animation">
            <AnimationModeSelect
              modes={motion.modes}
              onChange={(modes) => changeMotion({ modes })}
            />
            <Button
              size="sm"
              variant="ghost"
              className="justify-self-end rounded-full"
              onPress={onRandomize}
            >
              Randomize
            </Button>
          </ControlGroup>
        )}
        <ControlGroup label="Timing">
          <MotionTiming settings={motion} onChange={changeMotion} />
          {stagger && (
            <>
              <OptionSelect
                label="Stagger order"
                value={motion.order}
                items={ORDERS}
                onChange={(order) => changeMotion({ order })}
              />
              <Range
                label="Stagger"
                max={id === "motion-image" ? 2 : 0.4}
                step={0.01}
                value={motion.stagger}
                onChange={(stagger) => changeMotion({ stagger })}
              />
            </>
          )}
        </ControlGroup>
        {stagger && (
          <Disclosure className="border-t border-stroke p-4">
            <Disclosure.Heading>
              <Disclosure.Trigger className="flex min-h-9 w-full items-center gap-2 rounded-md text-left text-sm font-medium">
                Advanced settings
                <Disclosure.Indicator />
              </Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Content>
              <Disclosure.Body className="grid gap-4 px-0 pt-3 pb-1">
                <StaggerLimits settings={motion} onChange={changeMotion} />
              </Disclosure.Body>
            </Disclosure.Content>
          </Disclosure>
        )}
      </div>
    </section>
  );
}
