"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Calendar, Clock, Users } from "./Icons";
import { experiences, timeSlots } from "@/lib/data";
import { getSlotAvailability } from "@/lib/storage";

export default function QuickBooking() {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [packageId, setPackageId] = useState(experiences[0].id); const [date, setDate] = useState(today); const [time, setTime] = useState("18:00"); const [racers, setRacers] = useState("2"); const [refresh, setRefresh] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setRefresh(value => value + 1), 6000); return () => window.clearInterval(id); }, []);
  const slots = useMemo(() => timeSlots.map(slot => ({ ...slot, ...getSlotAvailability(date, slot.time) })), [date, refresh]);
  const selected = slots.find(item => item.time === time);
  const submit = (e: FormEvent) => { e.preventDefault(); localStorage.setItem("sparkrive-booking-draft", JSON.stringify({ packageId, date, time, racers: Number(racers) })); router.push(`/booking?package=${packageId}`); };
  return <form className="quick-booking" onSubmit={submit}>
    <label><span>Choose experience</span><select value={packageId} onChange={e => setPackageId(e.target.value)}>{experiences.filter(item => item.category !== "Membership").map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
    <label><span><Calendar className="h-4 w-4" /> Date</span><input min={today} type="date" value={date} onChange={e => setDate(e.target.value)} required /></label>
    <label><span><Clock className="h-4 w-4" /> Live slots</span><select value={time} onChange={e => setTime(e.target.value)}>{slots.map(slot => <option value={slot.time} disabled={slot.isFull} key={slot.time}>{slot.label} — {slot.isPrivate ? "Private event" : slot.remaining ? `${slot.remaining} karts left` : "Fully booked"}</option>)}</select></label>
    <label><span><Users className="h-4 w-4" /> Racers</span><select value={racers} onChange={e => setRacers(e.target.value)}>{[1,2,3,4,5,6,8,10,12].map(value => <option value={value} key={value}>{value} racer{value > 1 ? "s" : ""}</option>)}</select></label>
    <button className="button" type="submit" disabled={selected?.isFull}> {selected?.isFull ? "Choose another slot" : "Book your race"} <span>↗</span></button>
    <span className="quick-live-note"><i/> {selected?.isPrivate ? "Private event in progress" : `${selected?.remaining ?? 0} live karts available`}</span>
  </form>;
}
