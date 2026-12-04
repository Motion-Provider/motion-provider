import { Button, Modal } from "@heroui/react";
import { LayoutTemplate } from "lucide-react";
import { MotionContainer } from "motion-provider";
import dynamic from "next/dynamic";
import { usePlayground } from "../context/playground";
import { useDocumentLoader } from "../hooks/use-document-loader";
import { PresetsSkeleton } from "./loading-skeletons";

const Presets = dynamic(
  () => import("@/sections/presets").then((module) => module.Presets),
  { loading: PresetsSkeleton },
);

export function PresetsModal() {
  const {
    state: { project, dialog },
    actions,
  } = usePlayground();
  const { loadTemplate } = useDocumentLoader();

  return (
    <Modal>
      <Button
        size="md"
        variant={undefined}
        className="h-9 rounded-full px-2 min-[480px]:px-3 hover:bg-accent/5 hover:text-accent transition-all duration-200 bg-transparent text-foreground"
        onPress={() => actions.openDialog("presets")}
      >
        <LayoutTemplate
          size={16}
          className="hidden min-[480px]:block"
          aria-hidden
        />
        Presets
      </Button>
      <Modal.Backdrop
        isOpen={dialog === "presets"}
        onOpenChange={(open) => {
          if (open) actions.openDialog("presets");
          else actions.closeDialog();
        }}
      >
        <Modal.Container
          placement="center"
          scroll="inside"
          className="p-3 md:max-h-11/12"
        >
          <Modal.Dialog className="max-w-5xl">
            {({ close }) => (
              <>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading className="">
                    <MotionContainer
                      animation={{ mode: ["fadeUp", "filterBlurIn"] }}
                      className="text-4xl tracking-tighter"
                    >
                      Presets
                    </MotionContainer>
                  </Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <Presets
                    current={project.template}
                    onPick={async (template) => {
                      if (await loadTemplate(template)) close();
                    }}
                  />
                </Modal.Body>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
