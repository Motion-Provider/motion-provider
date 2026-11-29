import type { AnimationController } from "motion-provider";
import type { StaticImageData } from "next/image";

type ShowcaseSlot = 0 | 1 | 2 | 3 | 4 | 5;
export type ShowcaseSelected = ShowcaseItem["id"];

export interface ShowcaseItem {
  id: string;
  imgSrc?: StaticImageData;
  slot: ShowcaseSlot;
  title: string;
  tagline: string;
  desc: string;
  snippet: string;
}

export interface ShowcaseComponentProps {
  controller?: AnimationController;
  className?: string;
}
