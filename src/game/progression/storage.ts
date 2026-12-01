import { createInitialProgress } from "./reducer";
import type { GameProgress } from "./types";

const storageKey = "sql-game-progress-v1";

export function loadProgress(): GameProgress {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(storageKey) ?? "null",
    );
    if (!value || typeof value !== "object") return createInitialProgress();
    const data = value as Partial<GameProgress>;
    const counts = data.solvedByDifficulty;
    if (
      data.version !== 1 ||
      (data.playMode !== "zen" && data.playMode !== "game") ||
      ![
        data.streak,
        data.longestStreak,
        data.currency,
        data.protections,
        data.totalSolved,
        counts?.easy,
        counts?.medium,
        counts?.hard,
      ].every((count) => Number.isSafeInteger(count) && (count ?? -1) >= 0)
    )
      return createInitialProgress();
    return data as GameProgress;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GameProgress) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    return;
  }
}
