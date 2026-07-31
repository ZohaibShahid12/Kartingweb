import Image from "next/image";
import Link from "next/link";

export default function RacerSpotlight() {
  return <section className="section racer-spotlight-section"><div className="container racer-spotlight">
    <div className="racer-spotlight-photo"><Image src="/media/racer-spotlight.jpg" alt="Kart racer ready beside an indoor kart" fill sizes="(max-width: 900px) 100vw, 45vw" /></div>
    <div className="racer-spotlight-content"><span className="eyebrow">Racer spotlight</span><h2>The grid is for <strong>every racer.</strong></h2><p>From a first evening on track to a full championship battle, Sparkrive is made for people who want a great race day—at their pace, with a proper crew behind them.</p><div className="spotlight-points"><span>Friendly first-race briefing</span><span>Competitive sessions when you are ready</span><span>Live timing for every driver</span></div><Link href="/events" className="button button-outline">Join the next race <span>→</span></Link></div>
  </div></section>;
}
