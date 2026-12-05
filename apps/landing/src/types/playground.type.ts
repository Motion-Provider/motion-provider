import type data from "@/constants/playground.data";
import type { SetStateProps } from ".";

export type PlaygroundId = (typeof data)[number]["id"];

export type PlaygroundItem = {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: string;
  videoSrc?: string;
  poster?: string;
  captionsSrc?: string;
};

export type PlaygroundState = {
  activeItemId: PlaygroundId;
  setActiveItemId: SetStateProps<PlaygroundId>;
};
