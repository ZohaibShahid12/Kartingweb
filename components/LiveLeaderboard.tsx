"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { initialLeaderboard } from "@/lib/data";
import { LeaderboardEntry } from "@/lib/types";

const perturb = (value: string, index: number) => {
  const parts = value.split(":");
  const seconds = Number(parts[1]);
  const delta = ((Date.now() / 1000 + index * 7) % 8) * 0.01;
  return `${parts[0]}:${(seconds + delta).toFixed(2).padStart(5, "0")}`;
};

export default function LiveLeaderboard({ limit = 5, showLink = true }: { limit?: number; showLink?: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setTick((value) => value + 1), 4500); return () => window.clearInterval(id); }, []);
  const entries = useMemo<LeaderboardEntry[]>(() => initialLeaderboard.map((row, index) => ({ ...row, lap: tick ? perturb(row.lap, index) : row.lap })), [tick]);
  return <section className="leaderboard-card" aria-label="Live leaderboard">
    <div className="leaderboard-head"><div><span className="eyebrow">Live timing</span><h3>Current leaderboard</h3></div><span className="live-badge"><i/>LIVE</span></div>
    <div className="leaderboard-table"><div className="leaderboard-row leaderboard-labels"><span>Pos</span><span>Driver</span><span>Kart</span><span>Best lap</span></div>{entries.slice(0, limit).map((row) => <div className="leaderboard-row" key={row.driver}><strong>{row.position}</strong><span className="leaderboard-driver"><i className={`trend trend-${row.trend}`}/>{row.driver}</span><span>{row.kart}</span><strong>{row.lap}</strong></div>)}</div>
    {showLink && <Link className="leaderboard-link" href="/leaderboard">Open full leaderboard <span>→</span></Link>}
  </section>;
}
