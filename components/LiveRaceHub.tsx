"use client";

import Link from "next/link";
import LiveLeaderboard from "./LiveLeaderboard";
import LiveTrackStatus from "./LiveTrackStatus";

export default function LiveRaceHub() {
  return <section className="section live-hub-section"><div className="container">
    <div className="live-hub-header"><div><span className="eyebrow">Live from the circuit</span><h2>Every lap has a story.</h2><p>Track status, countdowns and timing are all in one race-ready dashboard.</p></div><Link href="/live" className="button button-outline">Watch live race feed <span>↗</span></Link></div>
    <div className="live-hub-grid"><LiveTrackStatus compact/><LiveLeaderboard/></div>
  </div></section>;
}
