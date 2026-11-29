import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ISLANDS,
  isIslandId,
  islandIds,
} from "@/features/islands/island-config";
import { IslandEditor } from "@/features/islands/island-editor";

type PageProps = { params: Promise<{ island: string }> };

export function generateStaticParams() {
  return islandIds.map((island) => ({ island }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { island } = await params;
  if (!isIslandId(island)) notFound();

  return {
    title: `${ISLANDS[island].name} | Motion Playground`,
    description: ISLANDS[island].description,
  };
}

export default async function IslandPage({ params }: PageProps) {
  const { island } = await params;
  if (!isIslandId(island)) notFound();

  return <IslandEditor key={island} id={island} />;
}
