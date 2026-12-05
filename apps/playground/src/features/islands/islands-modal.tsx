import { Button, Modal } from "@heroui/react";
import { Compass } from "lucide-react";
import {
  NavigationCard,
  navigationCardGrid,
} from "@/components/navigation-card";
import { ISLANDS, type IslandId, islandIds, islandPath } from "./island-config";

export function IslandsModal({ current }: { current?: IslandId }) {
  return (
    <Modal>
      <Button
        size="md"
        variant={undefined}
        className="h-9 rounded-full px-2 min-[480px]:px-3 hover:bg-accent/5 hover:text-accent transition-all duration-200 bg-transparent text-foreground"
      >
        <Compass size={16} className="hidden min-[480px]:block" aria-hidden />
        Islands
      </Button>
      <Modal.Backdrop>
        <Modal.Container placement="center" scroll="inside" className="p-3">
          <Modal.Dialog className="max-w-5xl">
            {({ close }) => (
              <>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading className="text-4xl tracking-tighter">
                    Islands
                  </Modal.Heading>
                  <p className="pr-8 text-sm text-muted">
                    Pick a component to try it on its own.
                  </p>
                </Modal.Header>
                <Modal.Body>
                  <div className={navigationCardGrid}>
                    {islandIds.map((id) => (
                      <NavigationCard
                        key={id}
                        title={ISLANDS[id].name}
                        description={ISLANDS[id].description}
                        image={ISLANDS[id].image}
                        current={id === current}
                        isIsland
                        label={
                          id === current ? "Current island" : "Open island"
                        }
                        action={{ href: islandPath(id), onNavigate: close }}
                      />
                    ))}
                  </div>
                </Modal.Body>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
