import { createContext, useContext } from "react";
import type { useGameProgress } from "../../hooks/useGameProgress";

type ProgressContextValue = ReturnType<typeof useGameProgress>;
export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("GameProgressProvider is missing.");
  return context;
}
