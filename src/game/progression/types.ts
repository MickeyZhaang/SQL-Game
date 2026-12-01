import type { Difficulty } from "../types";

export type PlayMode = "zen" | "game";

export type GameProgress = {
  version: 1;
  playMode: PlayMode;
  streak: number;
  longestStreak: number;
  currency: number;
  protections: number;
  solvedByDifficulty: Record<Difficulty, number>;
  totalSolved: number;
};

export type ProgressAction =
  | { type: "GAME_STARTED" }
  | { type: "MODE_SELECTED"; mode: PlayMode }
  | { type: "RUN_SOLVED"; difficulty: Difficulty }
  | { type: "SOLUTION_REVEALED" }
  | { type: "UNSOLVED_RUN_RESTARTED" }
  | { type: "PROTECTION_PURCHASED" };
