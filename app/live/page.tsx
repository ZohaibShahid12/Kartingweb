import PageHero from "@/components/PageHero";
import LiveTrackStatus from "@/components/LiveTrackStatus";
import LiveLeaderboard from "@/components/LiveLeaderboard";
import { imageBank } from "@/lib/data";
export const metadata={title:"Live Race Feed"};
export default function LivePage(){return <><PageHero eyebrow="Live from Sparkrive" title="The circuit is alive." copy="Follow track status, next-race timing and live lap boards from your phone or the venue display." image={imageBank.night}/><section className="section"><div className="container live-page-grid"><div><LiveTrackStatus/><div className="race-screen"><div className="race-screen-top"><span className="live-badge"><i/>LIVE FEED</span><span>Camera 01 · Start / Finish</span></div><div className="race-screen-copy"><span>Night Rush · Heat 03</span><strong>18 laps</strong><small>Race Control is tracking clean laps, position changes and fastest sectors.</small></div><div className="race-lanes"><i/><i/><i/><i/><i/></div></div></div><LiveLeaderboard limit={5} showLink={false}/></div></section></>}
