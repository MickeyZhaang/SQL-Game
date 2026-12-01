import { type ReactNode } from "react";
import { useGameProgress } from "../../hooks/useGameProgress";
import { ProgressContext } from "./context";

export function GameProgressProvider({ children }: { children: ReactNode }) {
  const value = useGameProgress();
  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}
