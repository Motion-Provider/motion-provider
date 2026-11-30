import { useReducedMotion } from "motion-provider";
import {
  createContext,
  type Dispatch,
  type ReactNode,
  use,
  useReducer,
} from "react";
import {
  type PlaygroundTopic,
  playgroundTopics,
} from "../../constants/playground-topics.data";

type State = {
  index: number;
  rotationOverride?: boolean;
};

type Action =
  | { type: "select"; index: number }
  | { type: "advance" }
  | { type: "setRotation"; enabled: boolean };

function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "select":
      return { index: action.index, rotationOverride: false };
    case "advance":
      return state.rotationOverride === false
        ? state
        : { ...state, index: (state.index + 1) % playgroundTopics.length };
    case "setRotation":
      return state.rotationOverride === action.enabled
        ? state
        : { ...state, rotationOverride: action.enabled };
  }
}

const TopicContext = createContext<PlaygroundTopic | null>(null);
const RotationContext = createContext<boolean | null>(null);
const DispatchContext = createContext<Dispatch<Action> | null>(null);

export function PlaygroundProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, { index: 0 });
  const reducedMotion = useReducedMotion();

  return (
    <DispatchContext value={dispatch}>
      <TopicContext
        value={playgroundTopics[state.index] ?? playgroundTopics[0]}
      >
        <RotationContext value={state.rotationOverride ?? !reducedMotion}>
          {children}
        </RotationContext>
      </TopicContext>
    </DispatchContext>
  );
}

function requireProvider<T>(value: T | null): T {
  if (value === null) {
    throw new Error("Playground components require PlaygroundProvider");
  }
  return value;
}

export function usePlaygroundTopic() {
  return requireProvider(use(TopicContext));
}

export function usePlaygroundRotationEnabled() {
  return requireProvider(use(RotationContext));
}

export function usePlaygroundDispatch() {
  return requireProvider(use(DispatchContext));
}
