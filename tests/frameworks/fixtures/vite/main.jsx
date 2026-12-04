import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Animated from "./animated.jsx";

createRoot(document.getElementById("root")).render(
  createElement(Animated, { id: "vite-animation" }),
);
