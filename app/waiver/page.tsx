import PageHero from "@/components/PageHero";
import WaiverForm from "@/components/WaiverForm";
import { imageBank } from "@/lib/data";
export const metadata={title:"Digital Safety Waiver"};
export default async function WaiverPage({ searchParams }:{searchParams:Promise<{reference?:string}>}){const params=await searchParams;return <><PageHero eyebrow="Pre-race checklist" title="Complete your safety waiver." copy="Save time at the circuit by confirming your safety waiver before you arrive." image={imageBank.track}/><section className="section"><div className="container waiver-layout"><WaiverForm reference={params.reference}/></div></section></>}
