"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, Flag, Users } from "./Icons";
import { getTrackState } from "@/lib/storage";
import { TrackState } from "@/lib/types";

const formatCountdown = (target: string) => {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

export default function LiveTrackStatus({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<TrackState | null>(null);
  const [countdown, setCountdown] = useState("12:00");

  useEffect(() => {
    const refresh = () => {
      const current = getTrackState();
      setState(current);
      setCountdown(formatCountdown(current.nextRaceAt));
    };
    refresh();
    const id = window.setInterval(refresh, 1000);
    const storage = (event: StorageEvent) => { if (event.key === "sparkrive-track-state") refresh(); };
    window.addEventListener("storage", storage);
    return () => { window.clearInterval(id); window.removeEventListener("storage", storage); };
  }, []);

  const mode = state?.mode || "Open";
  const offline = mode === "Maintenance" || mode === "Weather Delay";
  return <section className={`live-track-status ${compact ? "live-track-compact" : ""}`} aria-label="Live track status">
    <div className="live-status-head"><span className={`live-dot ${offline ? "is-warning" : ""}`}/><span>Live track status</span><Link href="/live">Open race feed <span>↗</span></Link></div>
    <div className="live-status-grid">
      <div><span className="live-label">Circuit</span><strong className={offline ? "status-warning" : "status-open"}>{mode}</strong><p>{state?.message || "Loading race control…"}</p></div>
      <div className="countdown-card"><span className="live-label"><Clock className="h-4 w-4"/> Next race starts</span><strong>{countdown}</strong><small>{state?.nextRaceLabel || "Night Rush — Heat 03"}</small></div>
      {!compact && <div><span className="live-label"><Users className="h-4 w-4"/> Check-in</span><strong>18:45</strong><p>Drivers should arrive 20 minutes before their scheduled session.</p></div>}
    </div>
    {!compact && <div className="live-status-footer"><Flag className="h-4 w-4"/><span>Live board refreshes every few seconds in this demo.</span><Link href="/leaderboard">View leaderboard →</Link></div>}
  </section>;
}
