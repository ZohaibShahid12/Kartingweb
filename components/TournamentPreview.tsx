"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCurrentTournament, getTournamentStandings, tournamentCards } from "@/lib/tournamentStorage";
import { TournamentDriver } from "@/lib/types";
type TournamentPreviewCard = (typeof tournamentCards)[number];

export default function TournamentPreview() {
  const [active, setActive] = useState<TournamentPreviewCard>(tournamentCards[0]);
  const [standings, setStandings] = useState<TournamentDriver[]>([]);
  useEffect(() => {
    const refresh = () => {
      const joined = getCurrentTournament();
      const current = joined || tournamentCards[0];
      setActive(current);
      setStandings(getTournamentStandings(current.id).slice(0, 3));
    };
    refresh();
    window.addEventListener("sparkrive-tournament-updated", refresh);
    return () => window.removeEventListener("sparkrive-tournament-updated", refresh);
  }, []);
  return <section className="section tournament-home-section"><div className="container tournament-preview">
    <div className="tournament-preview-image"><Image src="/media/tournament-grid.jpg" alt="Indoor karting grid ready for a championship race" fill sizes="(max-width: 900px) 100vw, 52vw" priority={false} /><div className="tournament-preview-image-overlay" /><span className="tournament-image-label">Digital championship · local demo mode</span></div>
    <div className="tournament-preview-content"><span className="eyebrow">Digital tournament series</span><h2>The grid is <strong>open.</strong></h2><p>Practice the format, collect local championship points and race your way up the Sparkrive season board.</p><div className="tournament-preview-meta"><span>Next digital race</span><strong>{active.countdown}</strong><span>Active racers</span><strong>{active.registered}</strong></div><div className="tournament-mini-board"><div className="tournament-mini-head"><span>Current top 3</span><small>{active.title}</small></div>{standings.map((driver, index) => <div className="tournament-mini-row" key={driver.name}><strong>#{index + 1}</strong><span>{driver.name}</span><b>{driver.points} pts</b></div>)}</div><Link href="/tournaments" className="button">Explore tournaments <span>→</span></Link></div>
  </div></section>;
}
