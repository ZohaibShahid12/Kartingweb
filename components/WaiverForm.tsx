"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Toast from "./Toast";
import { getBookings, updateBooking } from "@/lib/storage";

export default function WaiverForm({ reference }: { reference?: string }) {
  const [bookingId, setBookingId] = useState(reference || "");
  const [driver, setDriver] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError("");
    if (!bookingId.trim() || !driver.trim() || !accepted) { setError("Enter your booking reference, driver name and accept the safety waiver."); return; }
    const booking = getBookings().find((item) => item.id.toUpperCase() === bookingId.trim().toUpperCase());
    if (!booking) { setError("We could not find a booking with that reference on this browser."); return; }
    updateBooking(booking.id, { waiverStatus:"Complete", checkInStatus:"Ready to race" });
    setMessage(`Waiver complete for ${booking.name}. You are now ready for Race Control check-in.`);
  };
  return <><form className="waiver-form form-panel" onSubmit={submit}><span className="eyebrow">Digital safety waiver</span><h2>Ready before you arrive.</h2><p>Complete this demo waiver before your session so Race Control can move your booking to the ready-to-race list.</p><div className="form-grid"><div className="form-field"><label>Booking reference</label><input value={bookingId} onChange={e=>setBookingId(e.target.value)} placeholder="SRK-ABC123"/></div><div className="form-field"><label>Driver name</label><input value={driver} onChange={e=>setDriver(e.target.value)} placeholder="Your full name"/></div></div><label className="waiver-check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/><span>I confirm that I have read the safety briefing, will wear the required safety gear, and will follow all track marshal instructions.</span></label>{error && <p className="error">{error}</p>}<button className="button" type="submit">Submit safety waiver <span>↗</span></button><p className="waiver-note">For a production site, use a legal waiver provider, verified e-signature, and secure customer records.</p></form>{message && <Toast message={message} onClose={()=>setMessage("")}/>}<div className="waiver-side-card"><span className="eyebrow">First time racing?</span><h3>What happens next</h3><ol><li>Arrive 20 minutes before your slot.</li><li>Show your check-in pass at Race Control.</li><li>Collect helmet, attend briefing, and race.</li></ol><Link href="/track" className="text-link">Read track rules <span>→</span></Link></div></>;
}
