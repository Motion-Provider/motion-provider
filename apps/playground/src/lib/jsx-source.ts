const identifier = /^[$_\p{ID_Start}](?:[$\p{ID_Continue}]|\u200C|\u200D)*$/u;
const literalText = /^[^\u2028\u2029\p{Cc}\p{Cs}]*$/u;

const entities: Record<string, string> = {
  "&": "&amp;",
  '"': "&quot;",
  "<": "&lt;",
  ">": "&gt;",
  "{": "&#123;",
  "}": "&#125;",
};

export function jsLiteral(
  value: unknown,
  multiline = false,
  depth = 0,
): string {
  function collection(open: string, close: string, items: string[]) {
    if (!items.length) return open + close;
    if (!multiline) {
      const space = open === "{" ? " " : "";
      return open + space + items.join(", ") + space + close;
    }

    const inner = "  ".repeat(depth + 1);
    return `${open}\n${inner}${items.join(`,\n${inner}`)}\n${"  ".repeat(depth)}${close}`;
  }

  if (Array.isArray(value)) {
    return collection(
      "[",
      "]",
      value.map((item) => jsLiteral(item ?? null, multiline, depth + 1)),
    );
  }

  if (value && typeof value === "object") {
    const entries = Object.entries(value).flatMap(([key, item]) => {
      if (item === undefined) return [];

      // A computed key preserves an own property instead of setting the prototype.
      const name =
        key === "__proto__"
          ? '["__proto__"]'
          : identifier.test(key)
            ? key
            : jsLiteral(key);
      return [`${name}: ${jsLiteral(item, multiline, depth + 1)}`];
    });
    return collection("{", "}", entries);
  }

  return (JSON.stringify(value) ?? "undefined")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

export function jsxAttribute(name: string, value: unknown, multiline = false) {
  if (value === true) return name;
  if (typeof value === "string" && literalText.test(value)) {
    return `${name}="${value.replace(/[&"<>]/g, (character) => entities[character] ?? character)}"`;
  }
  return `${name}={${jsLiteral(value, multiline)}}`;
}

export function jsxText(value: string, preformatted = false) {
  // Keep exact whitespace when formatting would otherwise change the string.
  if (
    !preformatted &&
    (!value || value !== value.trim() || !literalText.test(value))
  ) {
    return `{${jsLiteral(value)}}`;
  }

  const source = value.replace(
    /[&<>{}]/g,
    (character) => entities[character] ?? character,
  );

  if (!preformatted) return source;

  return source.replace(/[ \t\n\r\f]+/gu, (whitespace, offset: number) => {
    const edge = offset === 0 || offset + whitespace.length === source.length;
    return whitespace.replace(
      edge ? /[ \t\n\r\f]/gu : /[\t\n\r\f]/gu,
      (character) => `&#${character.charCodeAt(0)};`,
    );
  });
}
