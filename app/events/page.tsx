import EventsClient from "@/components/EventsClient";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import { imageBank } from "@/lib/data";
export const metadata={title:"Live Events"};
export default function EventsPage(){return <><PageHero eyebrow="Sparkrive race calendar" title="Take your place on the grid." copy="League rounds, social sprints, family days and corporate challenges with live registration counts." image={imageBank.group}/><section className="section"><div className="container"><SectionHeading eyebrow="Upcoming track action" title="Race dates worth circling." copy="Pick an event category, see the race format and secure your place before the grid fills."/><EventsClient/></div></section></>}
