"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Facebook, Flag, Instagram, Linkedin, Mail, Phone, Pin } from "./Icons";
import Toast from "./Toast";
import { brand } from "@/lib/data";

export default function Footer() {
  const [email, setEmail] = useState(""); const [toast, setToast] = useState("");
  const subscribe = (event: FormEvent) => { event.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { setToast("Please enter a valid email address."); return; } setEmail(""); setToast("You’re on the Sparkrive grid. Watch your inbox."); };
  return <footer className="site-footer"><div className="container footer-top"><div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark"><Flag /></span><span className="brand-text">SPARKRIVE <i>KARTING</i></span></Link><p>Premium indoor karting for racers, friends, families and teams who expect more from every lap.</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram /></a><a href="#facebook" aria-label="Facebook"><Facebook /></a><a href="#linkedin" aria-label="LinkedIn"><Linkedin /></a></div></div><div><h4>Race now</h4><ul><li><Link href="/booking">Book a live slot</Link></li><li><Link href="/live">Track status</Link></li><li><Link href="/leaderboard">Live leaderboard</Link></li><li><Link href="/events">Upcoming events</Link></li><li><Link href="/account">Driver dashboard</Link></li></ul></div><div><h4>Visit the circuit</h4><ul className="contact-list"><li><Pin /> 18 Victory Lane, City Centre</li><li><Phone /> {brand.phone}</li><li><Mail /> {brand.email}</li></ul><p className="opening">Mon–Thu: 12 PM–10 PM<br/>Fri–Sun: 10 AM–12 AM</p></div><div className="newsletter"><h4>Keep your edge</h4><p>New races, exclusive grids and member-only drops. No spam—ever.</p><form onSubmit={subscribe}><input value={email} onChange={e => setEmail(e.target.value)} aria-label="Email address" placeholder="Your email address" type="email"/><button type="submit" aria-label="Subscribe">→</button></form></div></div><div className="container footer-bottom"><span>© 2026 Sparkrive Karting. Built for the fast lane.</span><span>Privacy · Terms · Safety policy</span></div>{toast && <Toast message={toast} type={toast.startsWith("Please") ? "error" : "success"} onClose={() => setToast("")}/>}</footer>;
}
