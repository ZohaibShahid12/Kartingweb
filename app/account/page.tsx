import PageHero from "@/components/PageHero";
import AccountDashboard from "@/components/AccountDashboard";
import { imageBank } from "@/lib/data";
export const metadata={title:"Driver Dashboard"};
export default function AccountPage(){return <><PageHero eyebrow="Your Sparkrive account" title="Your race story, saved." copy="Bookings, QR check-in passes, waivers, results and points—all in one driver view for this demo browser." image={imageBank.adult}/><section className="section"><div className="container"><AccountDashboard/></div></section></>}
