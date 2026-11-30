import type {
  AnimationModule,
  MotionAnimationProps,
  MotionChainConfigProps,
  MotionTextConfigProps,
} from "motion-provider";
import { transitions } from "motion-provider/catalog";
import type { CSSProperties } from "react";
import { jsLiteral, jsxAttribute, jsxText } from "@/lib/jsx-source";
import {
  ISLANDS,
  type IslandId,
  type IslandSettings,
  initialIslandSettings,
} from "./island-config";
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

function attributes(props: Record<string, unknown>, spaces = 6) {
  const indent = " ".repeat(spaces);
  return Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => {
      const attribute = jsxAttribute(name, value);
      const source =
        indent.length + attribute.length <= 80
          ? attribute
          : jsxAttribute(name, value, true);
      return `\n${indent}${source.replaceAll("\n", `\n${indent}`)}`;
    })
    .join("");
}

export type IslandExportMode = "module" | "component";
export type IslandExportStyling = "css" | "tailwind";

function changed<T>(value: T, initial: T) {
  return value === initial || value === 0 ? undefined : value;
}

function optionalProps<T extends object>(props: T) {
  return Object.values(props).some((value) => value !== undefined)
    ? props
    : undefined;
}

function motionDefinition({
  axis,
  offset,
  opacity,
  scale,
}: IslandSettings): AnimationModule {
  const transform = [
    offset && `translate${axis === "vertical" ? "Y" : "X"}(${offset}px)`,
    scale && scale !== 100 && `scale(${scale / 100})`,
  ]
    .filter(Boolean)
    .join(" ");
  return {
    initial: {
      ...(opacity ? { opacity: opacity / 100 } : {}),
      ...(transform ? { transform } : {}),
    },
    animate: {
      ...(opacity ? { opacity: 1 } : {}),
      ...(transform ? { transform: "none" } : {}),
    },
  };
}

function objectAppearance(settings: IslandSettings, initial: IslandSettings) {
  if (settings.shape === initial.shape && settings.tint === initial.tint) {
    return { classes: "wrap-anywhere" };
  }

  const radius = settings.shape === "round" ? "rounded-full" : "rounded-[28px]";
  return {
    style: objectStyle(settings),
    classes: `mx-auto grid aspect-square w-full max-w-[210px] place-items-center overflow-hidden wrap-anywhere p-[16px] text-center text-[length:clamp(1.2rem,4vw,1.75rem)] font-[650] tracking-[-0.05em] text-[#21130f] ${radius} [background-image:radial-gradient(circle_at_35%_20%,#ffffff60,transparent_60%)] bg-[${settings.tint}]`,
  };
}

function component(
  name: string,
  markup: string,
  mode: IslandExportMode,
  setup = "",
) {
  const prelude = setup ? `${setup}\n\n` : "";

  if (mode === "component") {
    return (
      prelude +
      markup
        .split("\n")
        .map((line) => line.slice(4))
        .join("\n")
    );
  }

  return `"use client";

import { ${name} } from "motion-provider";

${prelude}export default function ${name}Example() {
  return (
${markup}
  );
}
`;
}

export function exportIsland(
  id: IslandId,
  settings: IslandSettings,
  mode: IslandExportMode = "module",
  styling: IslandExportStyling = "css",
): string {
  const { name } = ISLANDS[id];
  const {
    animation: previewAnimation,
    image,
    bodyStyle,
  } = exampleFor(settings);
  const initial = initialIslandSettings(id);
  const { motion } = settings;
  const transition = changed(motion.transition, initial.motion.transition);
  const duration = changed(motion.duration, initial.motion.duration);
  const timing = {
    duration,
    delay: changed(motion.delay, initial.motion.delay),
    endDelay: changed(motion.endDelay, initial.motion.endDelay),
    fill: changed(motion.fill, initial.motion.fill),
  };
  const animation: MotionAnimationProps = {
    mode: previewAnimation.mode,
    transition,
    ...timing,
    duration:
      duration === transitions[transition ?? "default"].duration
        ? undefined
        : duration,
  };
  const stagger: MotionChainConfigProps = {
    delayLogic: changed(motion.order, initial.motion.order),
    duration: changed(motion.stagger, initial.motion.stagger),
    maxDelay: changed(motion.maxDelay, initial.motion.maxDelay),
  };
  const tailwind = styling === "tailwind";
  function appearance(
    style: CSSProperties | undefined,
    classes: string,
    classProp = "className",
  ) {
    return tailwind ? { [classProp]: classes } : { style };
  }

  switch (id) {
    case "motion": {
      const { style, classes } = objectAppearance(settings, initial);
      return component(
        name,
        `    <Motion${attributes({
          definition: motionDefinition(settings),
          timing: optionalProps({
            ease: transition && transitions[transition].ease,
            ...timing,
          }),
          ...appearance(style, classes),
        })}
    >
      ${jsxText(settings.label)}
    </Motion>`,
        mode,
      );
    }

    case "motion-container": {
      const { style, classes } = objectAppearance(settings, initial);
      return component(
        name,
        `    <MotionContainer${attributes({ animation, ...appearance(style, classes) })}
    >
      ${jsxText(settings.label)}
    </MotionContainer>`,
        mode,
      );
    }

    case "motion-text": {
      const textSize = changed(settings.textSize, initial.textSize);
      const textConfig: MotionTextConfigProps = {
        ...stagger,
        mode: changed(motion.split, initial.motion.split),
        space: changed(settings.textSpacing, initial.textSpacing),
      };
      const blocks = [
        {
          tag: "h2",
          text: settings.heading,
          style: textStyle,
          classes:
            "m-0 text-[length:clamp(1.45rem,5vw,4rem)] leading-[1.12] font-[650] tracking-[-0.055em]",
        },
        {
          tag: "p",
          text: settings.body,
          style: { ...bodyStyle, fontSize: textSize },
          classes: `m-0 mt-[1rem] wrap-anywhere leading-[1.6]${textSize ? ` text-[${textSize}px]` : ""}`,
        },
      ].filter(({ text }) => text.trim());

      if (!blocks.length) return "";

      return component(
        name,
        `    <div ${tailwind ? 'className="wrap-anywhere"' : 'style={{ overflowWrap: "anywhere" }}'}>
${blocks
  .map(
    ({
      tag,
      text,
      style,
      classes,
    }) => `      <MotionText elementType="${tag}"${attributes(
      {
        animation,
        config: optionalProps(textConfig),
        ...appearance(style, classes, "wrapperClassName"),
      },
      8,
    )}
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
      const color = changed(settings.tint, initial.tint);
      const config = optionalProps(stagger);

      if (tailwind) {
        const rings = Array.from({ length: settings.count }, (_, index) => {
          const { inset, opacity } = ringStyle(index, settings);
          return `"inset-[${inset}] opacity-[${opacity}]"`;
        });
        return component(
          name,
          `    <div role="img" aria-label="${settings.count} animated rings"
      className="relative mx-auto aspect-square w-full max-w-[420px]${color ? ` text-[${color}]` : ""}"
    >
      <MotionChain${attributes({ animation, config, className: "absolute inset-0" }, 8)}
      >
        {[
          ${rings.join(",\n          ")}
        ].map((ring) => (
          <div
            key={ring}
            className={"absolute rounded-full border border-current border-solid " + ring}
          />
        ))}
      </MotionChain>
    </div>`,
          mode,
        );
      }

      const setup = `function createRings(count: number) {
  const rings = Array.from({ length: count }, (_, index) => ({
    className: \`motion-chain-ring-\${count}-\${index}\`,
    inset: \`\${(index * 40) / count}%\`,
    opacity: 0.38 + (index * 0.62) / count,
  }));

  const ringCss = rings.map(({ className, inset, opacity }) => \`
    .\${className} {
      position: absolute;
      inset: \${inset};
      border: 1px solid currentColor;
      border-radius: 50%;
      opacity: \${opacity};
    }
  \`).join("\\n");

  return { rings, ringCss };
}

const ringCount = ${jsLiteral(settings.count)};
const { rings, ringCss } = createRings(ringCount);`;

      return component(
        name,
        `    <div role="img" aria-label={\`\${ringCount} animated rings\`}${attributes(
          {
            style: { ...chainStyle, color },
          },
        )}
    >
      <style>{ringCss}</style>
      <MotionChain${attributes({ animation, config, style: ringPosition }, 8)}
      >
        {rings.map(({ className }) => (
          <div key={className} className={className} />
        ))}
      </MotionChain>
    </div>`,
        mode,
        setup,
      );
    }

    case "motion-image":
      if (!image.img) return "";

      return component(
        name,
        `    <MotionImage${attributes({
          animation,
          config: {
            img: settings.image.isSample ? "/your-image.jpg" : image.img,
            pieces: image.pieces,
            fn: image.fn,
            ...stagger,
          },
          alt: settings.alt || undefined,
          ...appearance(
            imageStyle,
            "aspect-[16/10] w-full overflow-hidden rounded-[16px]",
            "wrapperClassName",
          ),
        })}
    />`,
        mode,
      );

    case "motion-link": {
      const timer = changed(
        Math.round(settings.wait * 1000),
        Math.round(initial.wait * 1000),
      );
      const linkAppearance = appearance(
        linkStyle,
        "inline-block rounded-full border border-current border-solid px-[16px] py-[8px] text-inherit no-underline [font:inherit]",
      );
      if (mode === "component") {
        return component(
          name,
          `    <MotionLink href="#details"${attributes({ timer, ...linkAppearance })}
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
          controller={{ controls: controller, trigger: true }}${attributes({ animation }, 10)}
        >
          {isOverview ? ${jsLiteral(settings.from)} : ${jsLiteral(settings.to)}}
        </MotionContainer>
      </div>
      <MotionLink
        href={\`#\${next}\`}
        controller={controller}${attributes({ timer }, 8)}
        navigate={() => {
          controller.reset();
          void controller.play();
          setView(next);
        }}${attributes(linkAppearance, 8)}
      >
        {isOverview ? ${jsLiteral(settings.linkLabel || "Continue")} : "Go back"}
      </MotionLink>
    </div>
  );
}
`;
    }
  }
}
