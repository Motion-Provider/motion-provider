import { jsLiteral, jsxAttribute, jsxText } from "@/lib/jsx-source";
import { ISLANDS, type IslandId, type IslandSettings } from "./island-config";
import {
  chainStyle,
  exampleFor,
  imageStyle,
  linkStyle,
  objectStyle,
  ringPosition,
  ringStyle,
  textStyle,
} from "./island-example";

function prop(name: string, value: unknown, spaces = 6) {
  const indent = " ".repeat(spaces);
  return (
    indent + jsxAttribute(name, value, true).replaceAll("\n", `\n${indent}`)
  );
}

export type IslandExportMode = "module" | "component";

function component(name: string, markup: string, mode: IslandExportMode) {
  if (mode === "component") {
    return markup
      .split("\n")
      .map((line) => line.slice(4))
      .join("\n");
  }

  return `"use client";

import { ${name} } from "motion-provider";

export default function ${name}Example() {
  return (
${markup}
  );
}
`;
}

function publicSource(src: string, origin: string) {
  return src.startsWith("/") ? `${origin}${src}` : src;
}

export function exportIsland(
  id: IslandId,
  settings: IslandSettings,
  origin: string,
  mode: IslandExportMode = "module",
): string {
  const { name } = ISLANDS[id];
  const {
    animation,
    stagger,
    textConfig,
    bodyStyle,
    image,
    definition,
    timing,
  } = exampleFor(settings);

  switch (id) {
    case "motion":
      return component(
        name,
        `    <Motion
${prop("definition", definition)}
${prop("timing", timing)}
${prop("style", objectStyle(settings))}
    >
      ${jsxText(settings.label)}
    </Motion>`,
        mode,
      );

    case "motion-container":
      return component(
        name,
        `    <MotionContainer
${prop("animation", animation)}
${prop("style", objectStyle(settings))}
    >
      ${jsxText(settings.label)}
    </MotionContainer>`,
        mode,
      );

    case "motion-text": {
      const blocks = [
        { tag: "h2", text: settings.heading, style: textStyle },
        { tag: "p", text: settings.body, style: bodyStyle },
      ].filter(({ text }) => text.trim());

      if (!blocks.length) return "";

      return component(
        name,
        `    <div style={{ overflowWrap: "anywhere" }}>
${blocks
  .map(
    ({ tag, text, style }) => `      <MotionText elementType="${tag}"
${prop("animation", animation, 8)}
${prop("config", textConfig, 8)}
${prop("style", style, 8)}
      >
        ${jsxText(text)}
      </MotionText>`,
  )
  .join("\n")}
    </div>`,
        mode,
      );
    }

    case "motion-chain": {
      const rings = Array.from({ length: settings.count }, (_, index) =>
        ringStyle(index, settings),
      );
      return component(
        name,
        `    <div role="img" aria-label="${settings.count} animated rings"
${prop("style", chainStyle)}
    >
      <MotionChain
${prop("animation", animation, 8)}
${prop("config", stagger, 8)}
${prop("style", ringPosition, 8)}
      >
        {(${jsLiteral(rings, true).replaceAll("\n", "\n        ")} as const).map((style) => (
          <div key={style.inset} style={style} />
        ))}
      </MotionChain>
    </div>`,
        mode,
      );
    }

    case "motion-image":
      if (!image.img) return "";

      return component(
        name,
        `    <MotionImage
${prop("animation", animation)}
${prop("config", { ...image, img: publicSource(image.img, origin) })}
${prop("alt", settings.alt)}
${prop("style", imageStyle)}
    />`,
        mode,
      );

    case "motion-link":
      if (mode === "component") {
        return component(
          name,
          `    <MotionLink href="#details"
${prop("timer", Math.round(settings.wait * 1000))}
${prop("style", linkStyle)}
    >
      ${jsxText(settings.linkLabel || "Continue")}
    </MotionLink>`,
          mode,
        );
      }

      return `"use client";

import { useState } from "react";
import { MotionContainer, MotionLink, useController } from "motion-provider";

export default function MotionLinkExample() {
  const [view, setView] = useState<"overview" | "details">("overview");
  const controller = useController();
  const isOverview = view === "overview";
  const next = isOverview ? "details" : "overview";

  return (
    <div>
      <div aria-live="polite">
        <MotionContainer
          key={view}
          elementType="h2"
          controller={{ controls: controller, trigger: true }}
${prop("animation", animation, 10)}
        >
          {isOverview ? ${jsLiteral(settings.from)} : ${jsLiteral(settings.to)}}
        </MotionContainer>
      </div>
      <MotionLink
        href={\`#\${next}\`}
        controller={controller}
        timer={${Math.round(settings.wait * 1000)}}
        navigate={() => {
          controller.reset();
          void controller.play();
          setView(next);
        }}
${prop("style", linkStyle, 8)}
      >
        {isOverview ? ${jsLiteral(settings.linkLabel || "Continue")} : "Go back"}
      </MotionLink>
    </div>
  );
}
`;
  }
}
