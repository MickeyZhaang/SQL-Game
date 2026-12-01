import { protectionCost, rewards } from "./constants";
import type { GameProgress, ProgressAction } from "./types";

export function createInitialProgress(): GameProgress {
  return {
    version: 1,
    playMode: "zen",
    streak: 0,
    longestStreak: 0,
    currency: 0,
    protections: 0,
    solvedByDifficulty: { easy: 0, medium: 0, hard: 0 },
    totalSolved: 0,
  };
}

export function gameProgressReducer(
  state: GameProgress,
  action: ProgressAction,
): GameProgress {
  switch (action.type) {
    case "GAME_STARTED":
      return { ...createInitialProgress(), playMode: "game" };
    case "MODE_SELECTED":
      return { ...state, playMode: action.mode };
    case "RUN_SOLVED": {
      if (state.playMode !== "game") return state;
      const streak = state.streak + 1;
      return {
        ...state,
        streak,
        longestStreak: Math.max(state.longestStreak, streak),
        currency: state.currency + rewards[action.difficulty],
        totalSolved: state.totalSolved + 1,
        solvedByDifficulty: {
          ...state.solvedByDifficulty,
          [action.difficulty]: state.solvedByDifficulty[action.difficulty] + 1,
        },
      };
    }
    case "UNSOLVED_RUN_RESTARTED":
      if (state.playMode !== "game" || state.streak === 0) return state;
      return state.protections > 0
        ? { ...state, protections: state.protections - 1 }
        : { ...state, streak: 0 };
    case "SOLUTION_REVEALED":
      return state.playMode === "game" && state.streak > 0
        ? { ...state, streak: 0 }
        : state;
    case "PROTECTION_PURCHASED":
      if (state.playMode !== "game" || state.currency < protectionCost)
        return state;
      return {
        ...state,
        currency: state.currency - protectionCost,
        protections: state.protections + 1,
      };
  }
}
