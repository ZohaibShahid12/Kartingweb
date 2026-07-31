import AdminDashboard from "@/components/AdminDashboard";
import PageHero from "@/components/PageHero";
import { imageBank } from "@/lib/data";
export const metadata={title:"Race Control"};
export default function AdminPage(){return <><PageHero eyebrow="Sparkrive internal demo" title="Race control dashboard." copy="Manage locally stored bookings, track status, check-ins, event entries and demo race results." image={imageBank.night}/><section className="section"><div className="container"><AdminDashboard/></div></section></>}
