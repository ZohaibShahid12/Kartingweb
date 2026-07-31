import GalleryClient from "@/components/GalleryClient";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import { imageBank } from "@/lib/data";
export const metadata={title:"Gallery"};
export default function GalleryPage(){return <><PageHero eyebrow="Captured at speed" title="The Sparkrive atmosphere." copy="Race-day energy, sharp lines, podium celebrations and the moments between every lap." image={imageBank.gallery1}/><section className="section"><div className="container"><SectionHeading eyebrow="Track photography" title="See the circuit in motion."/><GalleryClient /></div></section></>}
