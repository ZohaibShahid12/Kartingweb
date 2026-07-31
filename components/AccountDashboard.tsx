"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CheckInPass from "./CheckInPass";
import { getBookings, getRaceResults } from "@/lib/storage";
import { getGameHistory } from "@/lib/gameStorage";
import { getCurrentTournament, getTournamentStandings } from "@/lib/tournamentStorage";
import { Booking, GameScore, RaceResult, TournamentDriver } from "@/lib/types";

export default function AccountDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [results, setResults] = useState<RaceResult[]>([]);
  const [games, setGames] = useState<GameScore[]>([]);
  const [tournament, setTournament] = useState<ReturnType<typeof getCurrentTournament>>(null);
  const [standings, setStandings] = useState<TournamentDriver[]>([]);
  useEffect(() => {
    const load = () => {
      const history = getGameHistory();
      const active = getCurrentTournament();
      setBookings(getBookings()); setResults(getRaceResults()); setGames(history); setTournament(active);
      setStandings(active ? getTournamentStandings(active.id) : []);
    };
    load();
    window.addEventListener("sparkrive-game-updated", load);
    window.addEventListener("sparkrive-tournament-updated", load);
    return () => { window.removeEventListener("sparkrive-game-updated", load); window.removeEventListener("sparkrive-tournament-updated", load); };
  }, []);
  const points = useMemo(() => results.reduce((sum, result) => sum + result.points, 0), [results]);
  const currentDriver = games[0]?.playerName;
  const rank = currentDriver ? standings.findIndex((driver) => driver.name.toLowerCase() === currentDriver.toLowerCase()) + 1 : 0;
  const driverStanding = rank ? standings[rank - 1] : null;

  return <div className="account-dashboard"><div className="account-hero"><div><span className="eyebrow">Driver dashboard</span><h2>Your race life, in one place.</h2><p>View locally stored bookings, waiver status, check-in passes and race results from this browser.</p></div><Link href="/booking" className="button">Book another race <span>↗</span></Link></div><div className="account-stats"><div><span>Total bookings</span><strong>{bookings.length}</strong></div><div><span>Race points</span><strong>{points || "—"}</strong></div><div><span>Challenge best</span><strong>{games.length ? Math.max(...games.map((game) => game.score)).toLocaleString() : "—"}</strong><small>Local sprint score</small></div></div>
    {bookings.length ? <div className="account-bookings">{bookings.map((booking) => <article className="account-booking" key={booking.id}><div className="booking-pass-wrap"><CheckInPass reference={booking.id} small/><div><span className="eyebrow">{booking.checkInStatus || "Waiver pending"}</span><h3>{booking.packageName}</h3><p>{booking.date} · {booking.time} · {booking.racers} racer{booking.racers > 1 ? "s" : ""}</p></div></div><div className="booking-actions"><span className={`status status-${booking.status.toLowerCase()}`}>{booking.status}</span>{booking.waiverStatus === "Complete" ? <strong className="waiver-complete">Waiver complete</strong> : <Link href={`/waiver?reference=${booking.id}`} className="text-link">Complete waiver →</Link>}</div></article>)}</div> : <div className="empty-state"><strong>No race bookings on this browser yet.</strong><p>Book a session and your driver dashboard will populate automatically.</p><Link className="button" href="/booking">Book your race <span>↗</span></Link></div>}
    <section className="results-panel"><div><span className="eyebrow">Race history</span><h3>Results & fastest laps</h3></div>{results.length ? results.map((result) => <div className="result-row" key={result.bookingId}><span>P{result.position}</span><strong>{result.driver}</strong><span>{result.fastestLap}</span><span>{result.totalLaps} laps</span><span>+{result.points} pts</span></div>) : <p>Race results appear after Race Control marks a checked-in booking as complete.</p>}</section>
    <section className="challenge-history"><div className="challenge-history-head"><div><span className="eyebrow">Digital challenge</span><h3>Sprint Challenge history</h3></div><Link href="/race-challenge" className="button button-outline">Play again <span>→</span></Link></div>{games.length ? <div className="challenge-history-list">{games.slice(0, 5).map((game) => <div key={game.id}><span>{new Date(game.createdAt).toLocaleDateString()}</span><strong>{game.score.toLocaleString()} pts</strong><small>P{game.position} · {game.laps} laps · {game.badge}{game.championshipPoints ? ` · +${game.championshipPoints} champ pts` : ""}</small></div>)}</div> : <p>No Sprint Challenge runs saved on this browser yet.</p>}</section>
    <section className="your-championship"><div className="championship-copy"><span className="eyebrow">Your championship</span><h3>{tournament?.title || "Choose a tournament"}</h3><p>{tournament ? "Your challenge results contribute local points to this browser’s tournament standings." : "Join a digital championship and your next Sprint Challenge result will earn points."}</p>{tournament ? <Link href="/race-challenge" className="button button-outline">Continue racing <span>→</span></Link> : <Link href="/tournaments" className="button">Explore tournaments <span>→</span></Link>}</div>{tournament ? <div className="championship-stats"><div><span>Current rank</span><strong>{rank ? `#${rank}` : "—"}</strong></div><div><span>Total points</span><strong>{driverStanding?.points ?? "—"}</strong></div><div><span>Best finish</span><strong>{driverStanding?.lastPosition ? `P${driverStanding.lastPosition}` : "—"}</strong></div><div><span>Next race</span><strong>{tournament.countdown}</strong></div></div> : <div className="championship-empty">DEMO CHAMPIONSHIP DATA<br/>LOCAL BROWSER MODE</div>}</section>
  </div>;
}
