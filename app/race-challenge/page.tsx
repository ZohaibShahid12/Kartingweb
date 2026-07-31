import type { Metadata } from "next";
import SprintChallengeGame from "@/components/game/SprintChallengeGame";

export const metadata: Metadata = { title: "Sparkrive Sprint Challenge | Play the Track", description: "Race against AI traffic, collect boosts and earn a place on the Sparkrive local sprint leaderboard." };

export default function RaceChallengePage(){return <section className="challenge-page"><div className="container"><div className="challenge-page-intro"><span className="eyebrow">Playable karting experience</span><h1>Play the <strong>track.</strong></h1><p>A fast, responsive 2.5D sprint made for desktop and mobile. No download, no account, just race.</p></div><SprintChallengeGame/></div></section>}
