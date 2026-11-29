import { PresetsModal } from "@/components/presets-panel";
import { PlaygroundHeader } from "./playground-header";
import { PlaygroundLayout } from "./playground-layout";
import {
  InspectorPanel,
  PreviewPanel,
  WorkspacePanel,
} from "./playground-panels";

export function PlaygroundBody() {
  return (
    <PlaygroundLayout>
      <PlaygroundHeader>
        <PresetsModal />
      </PlaygroundHeader>
      <PreviewPanel />
      <WorkspacePanel />
      <InspectorPanel />
    </PlaygroundLayout>
  );
}
