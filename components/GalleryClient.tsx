"use client";
import { useMemo, useState } from "react";
import { Close } from "./Icons";
import { imageBank } from "@/lib/data";

const galleryItems = [
  { title: "Sparkrive night grid", group: "Track Action", image: imageBank.night }, { title: "Full-speed close battle", group: "Track Action", image: imageBank.adult }, { title: "Weekend racing league", group: "Racing Events", image: imageBank.group }, { title: "Junior race day", group: "Junior Karting", image: imageBank.junior }, { title: "Team on the podium", group: "Corporate Events", image: imageBank.corporate }, { title: "Pit lane ready", group: "Behind the Scenes", image: imageBank.gallery4 }, { title: "Grid lineup", group: "Racing Events", image: imageBank.gallery1 }, { title: "Circuit details", group: "Behind the Scenes", image: imageBank.gallery5 }, { title: "Family pace day", group: "Junior Karting", image: imageBank.gallery3 }, { title: "Corporate grid", group: "Corporate Events", image: imageBank.track },
];
const filters = ["All", "Track Action", "Racing Events", "Junior Karting", "Corporate Events", "Behind the Scenes"];

export default function GalleryClient() {
 const [active, setActive] = useState("All"); const [activeImage, setActiveImage] = useState<typeof galleryItems[number] | null>(null);
 const shown = useMemo(() => active === "All" ? galleryItems : galleryItems.filter(item => item.group === active), [active]);
 return <><div className="filter-bar">{filters.map(filter => <button className={`filter-button ${active === filter ? "active" : ""}`} key={filter} onClick={() => setActive(filter)}>{filter}</button>)}</div><div className="gallery-grid">{shown.map((item, index) => <button key={`${item.title}-${index}`} className="gallery-item" onClick={() => setActiveImage(item)}><img src={item.image} alt={item.title} loading="lazy"/><span>{item.title}</span></button>)}</div>{activeImage && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Gallery image"><button className="modal-close" onClick={() => setActiveImage(null)} aria-label="Close"><Close /></button><img className="lightbox-image" src={activeImage.image} alt={activeImage.title}/></div>}</>;
}
