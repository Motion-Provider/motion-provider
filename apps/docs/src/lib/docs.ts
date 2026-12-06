import { type CollectionEntry, getCollection } from "astro:content";

export type DocEntry = CollectionEntry<"docs">;

export type NavSection = "docs" | "learn";

export interface NavItem {
  readonly id: string;
  readonly href: string;
  readonly title: string;
  readonly status?: DocEntry["data"]["status"];
}

export interface NavGroup {
  readonly key: string;
  readonly label: string;
  readonly items: readonly NavItem[];
}

export interface DocsIndex {
  readonly nav: readonly NavGroup[];
  readonly flat: readonly NavItem[];
}

const ROOT_ID = "index";

export function docHref(id: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  return id === ROOT_ID ? base : `${base}/${id}`;
}

export function getSection(id: string): NavSection {
  if (id === "learn" || id.startsWith("learn/")) return "learn";

  return "docs";
}

function groupKey(id: string, section: NavSection): string {
  if (section === "learn") return section;

  const separator = id.indexOf("/");

  return separator === -1 ? "" : id.slice(0, separator);
}

function humanize(key: string): string {
  const text = key.replace(/-/g, " ");

  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function getDocs(): Promise<DocEntry[]> {
  return getCollection(
    "docs",
    ({ id, data }) =>
      id !== "api" &&
      !id.startsWith("api/") &&
      (import.meta.env.DEV || !data.draft),
  );
}

export function buildIndex(
  entries: readonly DocEntry[],
  section: NavSection,
): DocsIndex {
  const order = ({ data }: DocEntry): number =>
    section === "learn"
      ? (data.tutorial?.difficulty ?? data.order)
      : data.order;

  const sorted = entries
    .filter((entry) => getSection(entry.id) === section)
    .sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));

  const groups = new Map<string, NavItem[]>();

  for (const entry of sorted) {
    const key = groupKey(entry.id, section);

    const item: NavItem = {
      id: entry.id,
      href: docHref(entry.id),
      title: entry.data.title,
      status: entry.data.status,
    };

    const list = groups.get(key);

    if (list) {
      list.push(item);
    } else {
      groups.set(key, [item]);
    }
  }

  const nav: NavGroup[] = [...groups].map(([key, items]) => ({
    key,
    label: humanize(key),
    items,
  }));

  return { nav, flat: nav.flatMap((group) => group.items) };
}

export function getNeighbors(
  flat: readonly NavItem[],
  id: string,
): { prev: NavItem | undefined; next: NavItem | undefined } {
  const index = flat.findIndex((item) => item.id === id);

  return {
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index >= 0 ? flat[index + 1] : undefined,
  };
}
