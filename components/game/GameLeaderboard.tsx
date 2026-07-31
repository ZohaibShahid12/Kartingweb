"use client";

import { useEffect, useMemo, useState } from "react";
import { getGameScores } from "@/lib/gameStorage";
import { GameDuration, GameScore } from "@/lib/types";

const formatLap = (ms: number) => `00:${(ms / 1000).toFixed(2).padStart(5, "0")}`;

export default function GameLeaderboard({ compact = false }: { compact?: boolean }) {
  const [scores, setScores] = useState<GameScore[]>([]);
  const [filter, setFilter] = useState<"All" | GameDuration>("All");
  useEffect(() => {
    const refresh = () => setScores(getGameScores());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("sparkrive-game-updated", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("sparkrive-game-updated", refresh); };
  }, []);
  const visible = useMemo(() => scores.filter((item) => filter === "All" || item.duration === filter).slice(0, compact ? 5 : 10), [scores, filter, compact]);

  return <section className={`game-leaderboard ${compact ? "game-leaderboard-compact" : ""}`}>
    <div className="game-leaderboard-head"><div><span className="eyebrow">Digital challenge</span><h3>Sprint scores</h3></div><span className="live-badge"><i/>LOCAL</span></div>
    {!compact && <div className="game-score-tabs">{(["All", 60, 90, 100] as const).map((item) => <button key={String(item)} className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}>{item === "All" ? "All time" : `${item}s`}</button>)}</div>}
    {visible.length ? <div className="game-score-table"><div className="game-score-row game-score-labels"><span>Pos</span><span>Driver</span><span>Score</span><span>Best lap</span></div>{visible.map((score, index) => <div className="game-score-row" key={score.id}><strong>{index + 1}</strong><div><strong>{score.playerName}</strong><small>{score.badge} · {score.duration}s</small></div><strong>{score.score.toLocaleString()}</strong><strong>{formatLap(score.bestLapMs)}</strong></div>)}</div> : <div className="game-empty"><strong>The digital grid is open.</strong><span>Set the first score in the Sprint Challenge, then race your way into a local tournament.</span></div>}
  </section>;
}
