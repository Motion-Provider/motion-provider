import type {
  AnimationKeys,
  DelayLogic,
  MotionAnimationProps,
  TransitionKeys,
} from "motion-provider";

export type Attribute = string | number | boolean;
export type ElementNode = {
  id: string;
  tag: string;
  attributes: Record<string, Attribute>;
  style: Record<string, string>;
  children: MarkupNode[];
};
export type MarkupNode = string | ElementNode;
export type ComponentKind =
  | "MotionContainer"
  | "MotionText"
  | "MotionImage"
  | "MotionChain";
export type Layer = {
  id: string;
  tag: string;
  name: string;
  kind: ComponentKind;
  depth: number;
  itemCount: number;
};
export type Markup = {
  nodes: MarkupNode[];
  layers: Layer[];
  styles: string[];
  classes: string[];
  omitted: number;
};

export type Preset = Exclude<AnimationKeys, "default">;
export type Stagger = Exclude<DelayLogic, "custom">;
export type MotionSettings = {
  modes: Preset[];
  chainTarget?: "element";
  transition: TransitionKeys;
  duration: number;
  delay: number;
  endDelay: number;
  fill: NonNullable<MotionAnimationProps["fill"]>;
  split: "words" | "chars";
  stagger: number;
  order: Stagger;
  maxDelay: number;
  seed: number;
  pieces: number;
  interaction: "auto" | "hover" | "click";
};
export type Assignments = Record<string, MotionSettings>;
export type Project = {
  name: string;
  html: string;
  template?: string;
  assignments: Assignments;
};
export type Draft = Project & { id: string; updated: number };
export type View = "preview" | "code";
export type ExportStyling = "css" | "tailwind";
export type Scope = "individual" | "batch";
export type Device = "desktop" | "mobile";
