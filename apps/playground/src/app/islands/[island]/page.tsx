import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaygroundJsonLd } from "@/components/playground-json-ld";
import { pageMetadata, SEO } from "@/constants/seo.config";
import {
  ISLANDS,
  isIslandId,
  islandIds,
  islandPath,
} from "@/features/islands/island-config";
import { IslandEditor } from "@/features/islands/island-editor";

type PageProps = { params: Promise<{ island: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return islandIds.map((island) => ({ island }));
}

async function getIsland(params: PageProps["params"]) {
  const { island } = await params;
  if (!isIslandId(island)) notFound();

  const { name, description } = ISLANDS[island];
  return {
    island,
    path: islandPath(island),
    title: `${name} | ${SEO.siteName}`,
    description,
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { path, title, description } = await getIsland(params);
  return pageMetadata(path, title, description);
}

export default async function IslandPage({ params }: PageProps) {
  const { island, path, title, description } = await getIsland(params);
  return (
    <>
      <PlaygroundJsonLd path={path} title={title} description={description} />
      <IslandEditor key={island} id={island} />
    </>
  );
}
