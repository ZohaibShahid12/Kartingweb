"use client";

import { useMemo, useState } from "react";
import ExperienceCard from "./ExperienceCard";
import { experiences } from "@/lib/data";
import { ExperienceCategory } from "@/lib/types";

const filters: ("All" | ExperienceCategory)[] = ["All", "Adults", "Kids", "Groups", "Corporate", "Parties", "Membership"];

export default function ExperiencesClient() {
  const [active, setActive] = useState<(typeof filters)[number]>("All");
  const shown = useMemo(() => active === "All" ? experiences : experiences.filter(item => item.category === active), [active]);
  return <><div className="filter-bar">{filters.map(filter => <button key={filter} onClick={() => setActive(filter)} className={`filter-button ${active === filter ? "active" : ""}`}>{filter}</button>)}</div><div className="experiences-grid">{shown.map(experience => <ExperienceCard key={experience.id} experience={experience}/>)}</div></>;
}
