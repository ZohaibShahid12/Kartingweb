import Link from "next/link";
import { Check, Clock, Flag, Users } from "./Icons";
import { Experience } from "@/lib/types";

type Props = { experience: Experience; compact?: boolean };
export default function ExperienceCard({ experience, compact = false }: Props) {
  return <article className={`experience-card ${compact ? "experience-card-compact" : ""}`}>
    <div className="experience-image" style={{ backgroundImage: `linear-gradient(180deg, transparent 35%, rgba(0,0,0,.86)), url(${experience.image})` }}>
      {experience.popular && <span className="popular-badge">Most popular</span>}
      <span className="experience-price">From <strong>${experience.price}</strong></span>
    </div>
    <div className="experience-content">
      <div className="experience-meta"><span><Clock className="h-4 w-4" /> {experience.duration}</span><span><Users className="h-4 w-4" /> {experience.racers}</span></div>
      <h3>{experience.name}</h3><p>{experience.description}</p>
      {!compact && <ul className="mini-list">{experience.features.slice(0, 3).map(feature => <li key={feature}><Check className="h-4 w-4" />{feature}</li>)}</ul>}
      <div className="experience-card-footer"><span><Flag className="h-4 w-4" /> {experience.minAge}</span><Link href={`/booking?package=${experience.id}`} className="text-link">Book race <span>→</span></Link></div>
    </div>
  </article>;
}
