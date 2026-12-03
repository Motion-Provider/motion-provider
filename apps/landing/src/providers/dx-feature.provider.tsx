import { createContext, type ReactNode, use, useState } from "react";
import type { SetStateProps } from "@/types";
import {
  DEFAULT_COMPARISON_ID,
  DEFAULT_LIBRARY_ID,
  type DxComparisonID,
  type DxLibraryID,
} from "@/utils/comparison";

type DxComparisonActions = {
  setComparisonId: SetStateProps<DxComparisonID>;
  setLibraryId: (id: DxLibraryID) => void;
};

const DxComparisonIdContext = createContext<DxComparisonID | null>(null);
const DxLibraryIdContext = createContext<DxLibraryID | null>(null);
const DxComparisonActionsContext = createContext<DxComparisonActions | null>(
  null,
);

export function DxComparisonProvider({ children }: { children: ReactNode }) {
  const [comparisonId, setComparisonId] = useState<DxComparisonID>(
    DEFAULT_COMPARISON_ID,
  );
  const [libraryId, setLibraryId] = useState<DxLibraryID>(DEFAULT_LIBRARY_ID);

  const actions: DxComparisonActions = { setComparisonId, setLibraryId };

  return (
    <DxComparisonActionsContext value={actions}>
      <DxComparisonIdContext value={comparisonId}>
        <DxLibraryIdContext value={libraryId}>{children}</DxLibraryIdContext>
      </DxComparisonIdContext>
    </DxComparisonActionsContext>
  );
}

function useRequired<T>(value: T | null, hookName: string): T {
  if (value === null) {
    throw new Error(`${hookName} must be used inside <DxComparisonProvider>`);
  }

  return value;
}

export function useDxComparisonId(): DxComparisonID {
  return useRequired(use(DxComparisonIdContext), "useDxComparisonId");
}

export function useDxLibraryId(): DxLibraryID {
  return useRequired(use(DxLibraryIdContext), "useDxLibraryId");
}

export function useDxComparisonActions(): DxComparisonActions {
  return useRequired(use(DxComparisonActionsContext), "useDxComparisonActions");
}
