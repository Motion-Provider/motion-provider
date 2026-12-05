import { templateStyles } from "../constants/templates.data";
import type {
  ElementNode,
  ExportStyling,
  Markup,
  MarkupNode,
  Project,
} from "../types/playground";
import { jsLiteral, jsxAttribute, jsxText } from "./jsx-source";
import {
  animationFor,
  animationKindFor,
  chainChild,
  imageStyle,
  isElement,
  nodeProps,
  staggerFor,
  VOID_TAGS,
} from "./motion";
import { tailwindAppearance, templateUtilities } from "./tailwind-export";

const indent = (depth: number) => "  ".repeat(depth);
const htmlWhitespace = /^[ \t\n\r\f]+$/u;
const edgeWhitespace = /^[ \t\n\r\f]+|(?<=[^ \t\n\r\f])[ \t\n\r\f]+$/gu;
const lineBreak = /[\n\r]/u;
const blockTags = new Set(
  "address article aside blockquote caption dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr li main menu nav ol p pre section summary table tbody td tfoot th thead tr ul".split(
    " ",
  ),
);

interface ContentContext {
  preserveWhitespace: boolean;
  inTile: boolean;
}

function nodeContext(
  node: ElementNode,
  parent: ContentContext,
): ContentContext {
  const className = node.attributes.className;
  const classes = typeof className === "string" ? className.split(/\s+/u) : [];

  return {
    preserveWhitespace:
      parent.preserveWhitespace ||
      node.tag === "pre" ||
      node.tag === "textarea" ||
      /^(?:inline|contents)\b/u.test(node.style.display ?? "") ||
      /^(?:pre|pre-line|pre-wrap|break-spaces|preserve|preserve-breaks)\b/u.test(
        node.style.whiteSpace ?? node.style.whiteSpaceCollapse ?? "",
      ) ||
      classes.some((name) =>
        /(?:^|:)!?(?:inline|contents|whitespace-(?:pre|pre-line|pre-wrap|break-spaces))!?$/u.test(
          name,
        ),
      ),
    inTile: parent.inTile || classes.includes("mp-tile"),
  };
}

function inlineContent(node: MarkupNode | undefined): boolean {
  if (node === undefined) return false;
  if (!isElement(node)) return !htmlWhitespace.test(node);
  return !blockTags.has(node.tag);
}

const motionAttributes = new Set([
  "id",
  "className",
  "style",
  "title",
  "role",
  "tabIndex",
  "hidden",
  "lang",
  "dir",
  "alt",
  "wrapperClassName",
]);

function jsxProps(
  values: Record<string, unknown>,
  motion: boolean,
  tailwind: boolean,
) {
  const extra: [string, unknown][] = [];
  const direct = Object.entries(values)
    .map(([name, value]) => {
      if (typeof value === "undefined") return "";
      const validName = /^[a-zA-Z_$][\w$-]*$/.test(name);
      const custom = name.startsWith("data-") || name.startsWith("aria-");

      if (!validName || (motion && !custom && !motionAttributes.has(name))) {
        extra.push([name, value]);
        return "";
      }

      if (
        tailwind &&
        (name === "className" || name === "wrapperClassName") &&
        typeof value === "string" &&
        /[&<>]/u.test(value)
      ) {
        return ` ${name}={${jsLiteral(value)}}`;
      }

      return ` ${jsxAttribute(name, value)}`;
    })
    .join("");

  return (
    direct +
    (extra.length ? ` {...${jsLiteral(Object.fromEntries(extra))}}` : "")
  );
}

export function exportComponent(
  project: Project,
  markup: Markup,
  origin = "",
  styling: ExportStyling = "css",
) {
  const imports = new Set<string>();
  const layers = new Map(markup.layers.map((layer) => [layer.id, layer]));
  const registry: Record<string, unknown> = {};
  const tailwind = styling === "tailwind";
  const useTemplateClasses =
    tailwind && !!project.template && markup.styles.includes(templateStyles);
  const styles = useTemplateClasses
    ? markup.styles.filter((style) => style !== templateStyles)
    : markup.styles;
  const rootContext: ContentContext = {
    // Imported stylesheets can make leading or trailing whitespace visible.
    preserveWhitespace: markup.styles.some((style) => style !== templateStyles),
    inTile: false,
  };
  // Keep the original cascade when imported stylesheets can override utilities.
  const convertInline = tailwind && styles.length === 0;
  let hasStyle = false;

  function attributes(
    { style, ...rest }: ReturnType<typeof nodeProps>,
    motion = false,
    classProp = "className",
    keepInline?: string,
  ) {
    let styleSource = "";
    if (style && typeof style === "object") {
      const { classes, inline } = convertInline
        ? tailwindAppearance(style, {
            keepInline,
            hasClasses: Boolean(rest[classProp]),
          })
        : { classes: "", inline: style };
      if (classes)
        rest[classProp] = [rest[classProp], classes].filter(Boolean).join(" ");
      if (Object.keys(inline).length) {
        hasStyle = true;
        styleSource = ` style={${jsLiteral(inline)} as CSSProperties}`;
      }
    }

    return jsxProps(rest, motion, tailwind) + styleSource;
  }

  function elementProps(node: ElementNode, context: ContentContext) {
    const props = nodeProps(node);
    if (useTemplateClasses) {
      const classes = templateUtilities(
        node,
        project.template === "hero",
        context.inTile,
      );
      if (classes)
        props.className = [props.className, classes].filter(Boolean).join(" ");
    }
    return props;
  }

  function render(
    node: ElementNode,
    depth: number,
    parent: ContentContext,
  ): string {
    const pad = indent(depth);
    const context = nodeContext(node, parent);

    const layer = layers.get(node.id);
    const settings = project.assignments[node.id];
    const props = elementProps(node, context);
    if (project.template && origin && props.src === "/motion-orbit.webp")
      props.src = new URL(props.src, origin).href;

    const tag = node.tag;
    if (!layer || !settings)
      return element(tag, attributes(props), node.children, depth, context);

    const kind = animationKindFor(layer, settings);
    imports.add(kind);
    const id = `layer_${node.id.replaceAll(".", "_")}`;
    const config: Record<string, unknown> = {
      animation: animationFor(settings),
    };
    const spread = ` {...motionConfig.${id}.props}`;
    registry[id] = { type: kind, props: config };

    if (kind === "MotionImage") {
      const {
        src,
        className,
        style: _style,
        width: _width,
        height: _height,
        ...rest
      } = props;
      config.config = {
        img: src,
        pieces: settings.pieces,
        ...staggerFor(settings),
        ...(settings.interaction !== "auto"
          ? { fn: settings.interaction }
          : {}),
      };

      return `${pad}<MotionImage${spread}${attributes({ ...rest, wrapperClassName: className, style: imageStyle(node) }, true, "wrapperClassName", "position")} />`;
    }
    if (kind === "MotionText") {
      const { className, ...rest } = props;
      config.elementType = tag;
      config.config = { mode: settings.split, ...staggerFor(settings) };

      return `${pad}<MotionText${spread}${attributes({ ...rest, wrapperClassName: className }, true, "wrapperClassName")}>${jsxText(node.children.join(""))}</MotionText>`;
    }
    if (kind === "MotionChain") {
      const children = node.children.filter(isElement);
      const layout = chainChild(
        node,
        children.some((child) => !!project.assignments[child.id]),
        children,
      );
      config.config = staggerFor(settings);
      config.elementType = layout.tag;
      const first = children[0];
      const childProps =
        layout.shared && first
          ? elementProps(first, nodeContext(first, context))
          : layout.props;

      const items = children.map((child) => {
        if (layout.shared) {
          return element(
            "",
            "",
            child.children,
            depth + 2,
            nodeContext(child, context),
          );
        }
        return render(
          layout.list ? { ...child, tag: "div" } : child,
          depth + 2,
          context,
        );
      });

      return `${pad}<${tag}${attributes(props)}>\n${indent(depth + 1)}<MotionChain${spread}${attributes(childProps, true)}>\n${items.join("\n")}\n${indent(depth + 1)}</MotionChain>\n${pad}</${tag}>`;
    }

    config.elementType = tag;
    const children = VOID_TAGS.has(tag) ? [] : node.children;

    return element(
      "MotionContainer",
      spread + attributes(props, true),
      children,
      depth,
      context,
    );
  }

  function element(
    tag: string,
    props: string,
    children: MarkupNode[],
    depth: number,
    context: ContentContext,
  ) {
    const pad = indent(depth);

    if (
      VOID_TAGS.has(tag) ||
      (tag === "MotionContainer" && children.length === 0)
    )
      return `${pad}<${tag}${props} />`;

    if (children.every((node) => typeof node === "string")) {
      const text = children.join("");
      const content =
        !context.preserveWhitespace &&
        blockTags.has(tag) &&
        lineBreak.test(text)
          ? text.replace(edgeWhitespace, "")
          : text;
      return `${pad}<${tag}${props}>${jsxText(content)}</${tag}>`;
    }

    const content = renderChildren(children, depth + 1, context);
    return `${pad}<${tag}${props}>\n${content}\n${pad}</${tag}>`;
  }

  function renderChildren(
    children: MarkupNode[],
    depth: number,
    context: ContentContext,
  ): string {
    const pad = indent(depth);
    return children
      .flatMap((node, index) => {
        if (isElement(node)) return [render(node, depth, context)];
        if (!node) return [];

        // Formatting newlines matter only between inline siblings or in preformatted content.
        if (
          !context.preserveWhitespace &&
          htmlWhitespace.test(node) &&
          lineBreak.test(node)
        ) {
          return inlineContent(children[index - 1]) &&
            inlineContent(children[index + 1])
            ? [`${pad}${jsxText(" ")}`]
            : [];
        }
        return [`${pad}${jsxText(node)}`];
      })
      .join("\n");
  }

  const body = [
    styles.length && "      <style>{componentStyles}</style>",
    renderChildren(markup.nodes, 3, rootContext),
  ]
    .filter(Boolean)
    .join("\n");

  const stylesheet = styles.length
    ? `const componentStyles = \`${styles
        .join("\n")
        .replace(/[\\`]|\$\{/gu, "\\$&")
        .replaceAll("\r", "\\r")}\`;\n\n`
    : "";
  const styleImport = hasStyle
    ? 'import type { CSSProperties } from "react";\n'
    : "";
  const header = imports.size
    ? `${styleImport}import { createMotionConfig, ${[...imports].sort().join(", ")} } from "motion-provider";\n\nexport const motionConfig = createMotionConfig(${jsLiteral(registry, true)});\n\n`
    : styleImport && `${styleImport}\n`;

  return `${header}${stylesheet}export default function AnimatedComponent() {\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`;
}

export function fileName(project: Project) {
  return (
    (project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "animated-component") + ".tsx"
  );
}
