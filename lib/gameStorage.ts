import { GameScore } from "./types";

const SCORES_KEY = "sparkrive_game_scores";
const HISTORY_KEY = "sparkrive_game_history";

const safelyRead = (key: string): GameScore[] => {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const getGameScores = (): GameScore[] => safelyRead(SCORES_KEY)
  .sort((a, b) => b.score - a.score || a.bestLapMs - b.bestLapMs || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const getGameHistory = (): GameScore[] => safelyRead(HISTORY_KEY)
  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const saveGameScore = (score: GameScore) => {
  const scores = getGameScores();
  const history = getGameHistory();
  localStorage.setItem(SCORES_KEY, JSON.stringify([score, ...scores].slice(0, 100)));
  localStorage.setItem(HISTORY_KEY, JSON.stringify([score, ...history].slice(0, 60)));
  window.dispatchEvent(new CustomEvent("sparkrive-game-updated"));
};

export const clearGameScores = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SCORES_KEY);
  localStorage.removeItem(HISTORY_KEY);
  window.dispatchEvent(new CustomEvent("sparkrive-game-updated"));
};
