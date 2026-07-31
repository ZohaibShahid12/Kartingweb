import PageHero from "@/components/PageHero";
import CheckInStation from "@/components/CheckInStation";
import { imageBank } from "@/lib/data";
export const metadata={title:"Race Check-in"};
export default function CheckInPage(){return <><PageHero eyebrow="Race Control" title="Driver check-in." copy="Use a booking reference to simulate the digital check-in flow before a race." image={imageBank.night}/><section className="section"><div className="container"><CheckInStation/></div></section></>}
