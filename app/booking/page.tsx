import BookingForm from "@/components/BookingForm";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import { imageBank } from "@/lib/data";
export const metadata={title:"Book Your Race"};
export default async function BookingPage({searchParams}:{searchParams:Promise<{package?:string}>}){const params=await searchParams;return <><PageHero eyebrow="Real-time booking" title="Your fastest lap starts now." copy="Choose a live slot, see remaining kart availability, reserve your grid and complete your digital waiver." image={imageBank.night}/><section className="section"><div className="container"><SectionHeading eyebrow="Complete your booking" title="Build your race day."/><BookingForm initialPackage={params.package}/></div></section></>}
