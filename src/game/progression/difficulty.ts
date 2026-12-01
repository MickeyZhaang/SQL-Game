import type { Difficulty } from "../types";

export function chooseGameDifficulty(
  random: number,
  streak: number,
): Difficulty {
  if (streak < 5) return random < 0.3 ? "easy" : "medium";
  if (random < 0.25) return "easy";
  if (random < 0.85) return "medium";
  return "hard";
}
