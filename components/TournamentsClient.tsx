"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCurrentTournament, getTournamentStandings, joinTournament, tournamentCards } from "@/lib/tournamentStorage";
import { TournamentDriver } from "@/lib/types";

const formatLap = (ms: number) => `00:${(ms / 1000).toFixed(2).padStart(5, "0")}`;

export default function TournamentsClient() {
  const [selectedId, setSelectedId] = useState<string>(tournamentCards[0].id);
  const [joinedId, setJoinedId] = useState<string | null>(null);
  const [standings, setStandings] = useState<TournamentDriver[]>([]);
  const selected = useMemo(() => tournamentCards.find((card) => card.id === selectedId) || tournamentCards[0], [selectedId]);

  useEffect(() => {
    const refresh = () => {
      const joined = getCurrentTournament();
      setJoinedId(joined?.id || null);
      setStandings(getTournamentStandings(selectedId));
    };
    refresh();
    window.addEventListener("sparkrive-tournament-updated", refresh);
    return () => window.removeEventListener("sparkrive-tournament-updated", refresh);
  }, [selectedId]);

  const join = (id: string) => {
    joinTournament(id);
    setSelectedId(id);
    setJoinedId(id);
    setStandings(getTournamentStandings(id));
  };

  return <main className="tournaments-page">
    <section className="tournament-hero"><Image src="/media/tournament-grid.jpg" alt="Indoor kart racers lined up for a tournament grid" fill priority sizes="100vw" /><div className="tournament-hero-overlay" /><div className="container tournament-hero-content"><span className="eyebrow">Sparkrive digital championship</span><h1>Race for the <strong>season.</strong></h1><p>Enter the Sparkrive digital championship, collect points and climb the grid. Your results save in this browser for the local demo experience.</p><div className="tournament-hero-actions"><Link href="/race-challenge" className="button">Play a challenge race <span>→</span></Link><a href="#standings" className="button button-outline">View standings</a></div><div className="tournament-demo-label">DEMO CHAMPIONSHIP DATA · LOCAL BROWSER MODE</div></div></section>

    <section className="section tournaments-section"><div className="container"><div className="section-row"><div className="section-heading"><span className="eyebrow">Choose your grid</span><h2>Find your <strong>format.</strong></h2><p>Each local tournament uses your Sparkrive Sprint Challenge results to update its own seasonal board.</p></div><span className="tournament-join-status">{joinedId ? `Joined: ${tournamentCards.find((card) => card.id === joinedId)?.title}` : "Choose a tournament to enter"}</span></div><div className="tournament-card-grid">{tournamentCards.map((card) => <article className={`tournament-card ${card.id === selectedId ? "is-selected" : ""} ${card.id === joinedId ? "is-joined" : ""}`} key={card.id}><div className="tournament-card-top"><span>{card.entry}</span><b>{card.registered} racers</b></div><h3>{card.title}</h3><p>{card.description}</p><div className="tournament-card-meta"><span><b>{card.rounds}</b> rounds</span><span><b>{card.raceType}</b></span><span><b>{card.prize}</b></span></div><div className="tournament-card-bottom"><small>{card.countdown}</small><div><button className="text-button" onClick={() => setSelectedId(card.id)}>View standings</button><button className="tournament-join-button" onClick={() => join(card.id)}>{card.id === joinedId ? "Joined" : "Join tournament"}</button></div></div></article>)}</div></div></section>

    <section className="section section-soft" id="standings"><div className="container tournament-standings-layout"><div className="tournament-standings-intro"><span className="eyebrow">Season control</span><h2>{selected.title}</h2><p>{selected.description}</p><div className="next-grid-card"><span>Next grid</span><strong>{selected.countdown}</strong><small>{selected.raceType} · {selected.rounds} rounds total</small></div>{joinedId === selected.id ? <Link href="/race-challenge" className="button">Continue racing <span>→</span></Link> : <button className="button" onClick={() => join(selected.id)}>Join this tournament <span>→</span></button>}</div><div className="tournament-standings-table"><div className="standings-table-head"><div><span className="eyebrow">Live local standings</span><h3>Championship board</h3></div><span className="live-badge"><i />LOCAL DEMO</span></div><div className="standings-row standings-labels"><span>Pos</span><span>Driver</span><span>Races</span><span>Wins</span><span>Fastest lap</span><span>Points</span><span>Trend</span></div>{standings.map((driver, index) => <div className="standings-row" key={driver.name}><strong>#{index + 1}</strong><strong>{driver.name}</strong><span>{driver.races}</span><span>{driver.wins}</span><span>{formatLap(driver.fastestLapMs)}</span><b>{driver.points}</b><span className={`trend trend-${driver.trend}`}>{driver.trend === "up" ? "↑" : driver.trend === "down" ? "↓" : "—"}</span></div>)}<p className="tournament-local-note">Tournament data is stored locally in this browser. It is a demo standings system, not shared multiplayer timing.</p></div></div></section>
  </main>;
}
