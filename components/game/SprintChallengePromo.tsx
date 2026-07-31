import Link from "next/link";

export default function SprintChallengePromo() {
  return <section className="section sprint-promo-section">
    <div className="container sprint-promo">
      <div className="sprint-promo-copy"><span className="eyebrow">Digital race experience</span><h2>Think you can <strong>own the track?</strong></h2><p>Take on the Sparkrive Sprint Challenge. Dodge traffic, hit boost zones, collect race points and set your fastest lap.</p><div className="sprint-promo-actions"><Link href="/race-challenge" className="button">Play 90-second challenge <span>→</span></Link><span>Desktop + mobile controls available</span></div></div>
      <div className="sprint-preview" aria-hidden="true"><div className="preview-track"><i/><i/><i/><i/><b className="preview-kart preview-kart-ai"/><b className="preview-kart preview-kart-player"/><em className="preview-token one">+</em><em className="preview-token two">+</em><span className="preview-boost">BOOST</span></div><div className="preview-hud preview-speed"><small>Speed</small><strong>86</strong><span>KM/H</span></div><div className="preview-hud preview-score"><small>Score</small><strong>12,480</strong></div><div className="preview-hud preview-lap"><small>Lap</small><strong>04/08</strong></div></div>
    </div>
  </section>;
}
