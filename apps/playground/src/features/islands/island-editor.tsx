"use client";

import { Button, Modal, Tabs, Toast } from "@heroui/react";
import { Code2, Copy, Download } from "lucide-react";
import dynamic from "next/dynamic";
import { useDeferredValue, useState } from "react";
import { PlaygroundHeader } from "@/features/playground-header";
import { PlaygroundLayout } from "@/features/playground-layout";
import { useCopy } from "@/hooks/use-clipboard";
import { useOrigin } from "@/hooks/use-origin";
import { randomized } from "@/lib/motion";
import { downloadText } from "@/lib/transfer";
import type { MotionSettings } from "@/types/playground";
import {
  ISLANDS,
  type IslandId,
  type IslandSettings,
  initialIslandSettings,
} from "./island-config";
import { IslandContentSettings, IslandMotionSettings } from "./island-controls";
import { exportIsland, type IslandExportMode } from "./island-export";
import { IslandPreview } from "./island-preview";

const CodePane = dynamic(() =>
  import("@/components/code-pane").then(({ CodePane }) => CodePane),
);

const exportModes = [
  { id: "module", label: "Module" },
  { id: "component", label: "Component JSX" },
] as const;

function IslandExport({
  id,
  settings,
  origin,
}: {
  id: IslandId;
  settings: IslandSettings;
  origin: string;
}) {
  const [mode, setMode] = useState<IslandExportMode>("module");
  const copy = useCopy();
  const source = exportIsland(id, settings, origin, mode);

  return (
    <Modal>
      <Button
        variant="primary"
        className="w-full rounded-md"
        isDisabled={!source}
      >
        <Code2 size={17} aria-hidden />
        Export code
      </Button>
      <Modal.Backdrop>
        <Modal.Container placement="center" scroll="inside" className="p-3">
          <Modal.Dialog className="max-w-3xl">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Export {ISLANDS[id].name} example</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <Tabs
                selectedKey={mode}
                onSelectionChange={(key) => {
                  if (key === "module" || key === "component") setMode(key);
                }}
              >
                <Tabs.ListContainer>
                  <Tabs.List aria-label="Code export format">
                    {exportModes.map(({ id, label }) => (
                      <Tabs.Tab key={id} id={id}>
                        {label}
                        <Tabs.Indicator />
                      </Tabs.Tab>
                    ))}
                  </Tabs.List>
                </Tabs.ListContainer>
                {exportModes.map(({ id: format }) => (
                  <Tabs.Panel
                    key={format}
                    id={format}
                    className="grid min-w-0 gap-3 pt-3"
                  >
                    {format === "component" && id === "motion-link" && (
                      <p className="text-sm text-muted">
                        Connect an animation controller to play an exit
                        animation.
                      </p>
                    )}
                    {mode === format && <CodePane source={source} />}
                  </Tabs.Panel>
                ))}
              </Tabs>
            </Modal.Body>
            <Modal.Footer className="flex-wrap">
              <Button
                variant="outline"
                onPress={() =>
                  downloadText(
                    `${id}-${mode === "module" ? "example" : "component"}.tsx`,
                    source,
                  )
                }
              >
                <Download size={16} aria-hidden />
                Download TSX
              </Button>
              <Button onPress={() => void copy(source)}>
                <Copy size={16} aria-hidden />
                Copy code
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export function IslandEditor({ id }: { id: IslandId }) {
  const [draft, setDraft] = useState(() => ({
    settings: initialIslandSettings(id),
    revision: 0,
  }));
  const { settings } = draft;
  const preview = useDeferredValue(draft);
  const origin = useOrigin();

  function updateSettings(
    update: (settings: IslandSettings) => IslandSettings,
  ) {
    setDraft(({ settings, revision }) => ({
      settings: update(settings),
      revision: revision + 1,
    }));
  }

  function changeMotion(patch: Partial<MotionSettings>) {
    updateSettings((current) => ({
      ...current,
      motion: { ...current.motion, ...patch },
    }));
  }

  return (
    <div className="mp-shell min-h-dvh text-foreground">
      <Toast.Provider placement="top" />
      <PlaygroundLayout className="pb-4 lg:h-dvh lg:grid-rows-[52px_minmax(0,1fr)]">
        <PlaygroundHeader island={id} />
        <section
          aria-label={ISLANDS[id].name}
          className="mp-panel flex min-h-0 flex-col lg:col-start-2 lg:row-start-2"
        >
          <IslandPreview
            key={preview.revision}
            id={id}
            settings={preview.settings}
          />
        </section>
        <IslandContentSettings
          id={id}
          settings={settings}
          onChange={(patch) =>
            updateSettings((current) => ({ ...current, ...patch }))
          }
          onMotionChange={changeMotion}
          onReset={() => updateSettings(() => initialIslandSettings(id))}
          exportAction={
            <IslandExport id={id} settings={settings} origin={origin} />
          }
        />
        <IslandMotionSettings
          id={id}
          settings={settings}
          onMotionChange={changeMotion}
          onRandomize={() =>
            updateSettings((current) => ({
              ...current,
              motion: randomized(current.motion),
            }))
          }
        />
      </PlaygroundLayout>
    </div>
  );
}
