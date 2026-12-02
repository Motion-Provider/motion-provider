import type { ElementNode } from "../types/playground";

const templateClasses: Record<string, string> = {
  "mp-kicker":
    "text-[#ff9a6a] uppercase [font:650_10px_system-ui] tracking-[.17em]",
  "mp-stack": "grid list-none gap-[10px] p-0",
  "mp-tile":
    "block rounded-[10px] border border-solid border-[#3a302b] bg-[#211c19] p-[16px]",
  "mp-grid":
    "grid grid-cols-[repeat(auto-fit,minmax(min(100%,130px),1fr))] gap-[10px]",
  "mp-row": "flex flex-wrap items-center gap-[8px]",
  "mp-input":
    "min-w-0 rounded-[7px] border border-solid border-[#514037] bg-[#1b1715] px-[13px] py-[10px] text-[#f8eee8]",
  "mp-art":
    "block w-[min(100%,312px)] [max-inline-size:76dvh] aspect-[1.68] object-cover object-center mix-blend-screen [mask-image:radial-gradient(ellipse_at_center,#000_42%,transparent_74%)]",
  "mp-price": "text-[27px] font-bold tracking-[-.04em] text-[#ff9b70]",
  "mp-media": "aspect-[1.7] w-full max-w-[380px] rounded-[8px] object-cover",
  "mp-nav": "justify-between border-b border-solid border-[#40342e] pb-[14px]",
};

export function templateUtilities(
  node: ElementNode,
  hero: boolean,
  inTile: boolean,
) {
  const { tag, attributes } = node;
  const classes =
    typeof attributes.className === "string"
      ? attributes.className.split(/\s+/u)
      : [];
  const utilities = classes.flatMap((name) =>
    Object.hasOwn(templateClasses, name) ? [templateClasses[name]] : [],
  );

  if (classes.includes("mp-example")) {
    utilities.push(
      "grid min-h-screen content-center bg-[#131110] font-[family-name:system-ui,sans-serif] text-[#faf3ef]",
      hero
        ? "justify-items-center gap-[clamp(8px,2.65dvh,14px)] px-[16px] py-[12px] text-center"
        : "gap-[20px] p-[clamp(24px,7vw,72px)]",
    );
  }
  if (["h1", "h2", "h3", "p", "ul", "ol"].includes(tag)) utilities.push("m-0");
  if (tag === "h1" || tag === "h2") {
    utilities.push(
      "font-bold leading-[1.04] tracking-[-.065em]",
      hero && tag === "h1"
        ? "w-fit text-[length:clamp(37px,8vw,67px)] text-[#fff5ef] [padding:0_.075em_.07em]"
        : "text-[length:clamp(30px,7vw,62px)]",
    );
  }
  if (tag === "p") {
    utilities.push("max-w-[46ch] leading-[1.6]");
    if (!classes.includes("mp-price")) utilities.push("text-[#bfb1aa]");
    if (hero) utilities.push("text-[13px]");
    if (inTile) utilities.push("mt-[5px]");
  }
  if (tag === "label") utilities.push("text-[#d8cac3]");
  if (tag === "a" || tag === "button") utilities.push("cursor-pointer");
  if (tag === "button" || classes.includes("mp-button")) {
    utilities.push(
      "inline-grid place-items-center rounded-[7px] border border-solid px-[15px] py-[10px] whitespace-nowrap no-underline [font:600_13px_system-ui]",
      classes.includes("mp-outline")
        ? "border-[#453730] bg-[#231d1a] text-[#f4eae4]!"
        : "border-[#ff955f] bg-[#ff955f] text-[#20120c]!",
    );
  } else if (tag === "a") {
    utilities.push("text-[#ff935f]");
  }
  if (hero && classes.includes("mp-row"))
    utilities.push("mt-[4px] justify-center");

  return utilities.join(" ");
}

export function tailwindAppearance(
  style: Record<string, string>,
  { keepInline, hasClasses }: { keepInline?: string; hasClasses: boolean },
) {
  const entries = Object.entries(style).map(([name, value]) => {
    const property = name.startsWith("--")
      ? name
      : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    return { name, property: property.replace(/^ms-/, "-ms-"), value };
  });
  const classes: string[] = [];
  const inline: [string, string][] = [];
  // Give converted inline declarations priority over ordinary utilities.
  const variant = hasClasses ? "[&&]:" : "";

  for (const { name, property, value } of entries) {
    const important = /\s*!important$/i.test(value);
    const candidate = value.replace(/\s*!important$/i, "").trim();
    const overlaps = entries.some(
      ({ property: other }) =>
        !property.startsWith("--") &&
        !other.startsWith("--") &&
        (other.startsWith(`${property}-`) || property.startsWith(`${other}-`)),
    );

    // Keep declarations that require CSS escaping or depend on declaration order.
    if (
      name === keepInline ||
      overlaps ||
      !/^-{0,2}[\w-]+$/u.test(property) ||
      !/^[\w#.,%/()+* -]+$/u.test(candidate) ||
      candidate.includes("_") ||
      /\burl\(/i.test(candidate)
    ) {
      inline.push([name, value]);
    } else {
      classes.push(
        `${variant}[${property}:${candidate.replace(/ +/g, "_")}]${important ? "!" : ""}`,
      );
    }
  }

  return { classes: classes.join(" "), inline: Object.fromEntries(inline) };
}
