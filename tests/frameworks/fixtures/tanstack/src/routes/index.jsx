import { createFileRoute } from "@tanstack/react-router";
import Animated from "../../animated.jsx";

export const Route = createFileRoute("/")({
  component: Page,
});

function Page() {
  return <Animated id="tanstack-animation" />;
}
