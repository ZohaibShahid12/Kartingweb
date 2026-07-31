"use client";

import { FormEvent, useState } from "react";
import CheckInPass from "./CheckInPass";
import { getBookings, updateBooking } from "@/lib/storage";
import { Booking } from "@/lib/types";

export default function CheckInStation() {
  const [reference, setReference] = useState(""); const [booking, setBooking] = useState<Booking | null>(null); const [message, setMessage] = useState("");
  const find = (event: FormEvent) => { event.preventDefault(); setMessage(""); const found = getBookings().find((item) => item.id.toUpperCase() === reference.trim().toUpperCase()); if (!found) { setBooking(null); setMessage("No booking was found on this browser. Use a reference created from the Booking page."); return; } setBooking(found); };
  const checkIn = () => { if (!booking) return; if (booking.waiverStatus !== "Complete") { setMessage("This driver must complete the digital safety waiver before Race Control can check them in."); return; } const updated = { ...booking, checkInStatus:"Ready to race" as const }; updateBooking(booking.id, updated); setBooking(updated); setMessage("Check-in successful. Driver is now in the ready-to-race queue."); };
  return <div className="checkin-layout"><form className="checkin-form form-panel" onSubmit={find}><span className="eyebrow">QR / reference check-in</span><h2>Find a driver booking.</h2><p>In the demo, enter the booking reference shown after checkout. A production version can connect this screen to a QR scanner.</p><div className="form-field"><label>Booking reference</label><input value={reference} onChange={e=>setReference(e.target.value)} placeholder="SRK-ABC123"/></div><button className="button" type="submit">Find booking <span>↗</span></button>{message && <p className={message.startsWith("Check") ? "checkin-success" : "error"}>{message}</p>}</form>{booking && <article className="checkin-booking"><CheckInPass reference={booking.id}/><div><span className="eyebrow">{booking.checkInStatus || "Waiver pending"}</span><h3>{booking.name}</h3><p>{booking.packageName} · {booking.date} at {booking.time}</p><p>Safety waiver: <strong>{booking.waiverStatus || "Pending"}</strong></p><button className="button" onClick={checkIn}>Mark ready to race <span>↗</span></button></div></article>}</div>;
}
