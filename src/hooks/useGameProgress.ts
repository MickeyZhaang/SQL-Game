import { useEffect, useReducer } from "react";
import { gameProgressReducer } from "../game/progression/reducer";
import { loadProgress, saveProgress } from "../game/progression/storage";
import type { PlayMode } from "../game/progression/types";
import type { Difficulty } from "../game/types";

export function useGameProgress() {
  const [progress, dispatch] = useReducer(
    gameProgressReducer,
    undefined,
    loadProgress,
  );
  useEffect(() => saveProgress(progress), [progress]);
  return {
    progress,
    startGame: () => dispatch({ type: "GAME_STARTED" }),
    selectMode: (mode: PlayMode) => dispatch({ type: "MODE_SELECTED", mode }),
    recordSolved: (difficulty: Difficulty) =>
      dispatch({ type: "RUN_SOLVED", difficulty }),
    restartUnsolved: () => dispatch({ type: "UNSOLVED_RUN_RESTARTED" }),
    revealSolution: () => dispatch({ type: "SOLUTION_REVEALED" }),
    purchaseProtection: () => dispatch({ type: "PROTECTION_PURCHASED" }),
  };
}
