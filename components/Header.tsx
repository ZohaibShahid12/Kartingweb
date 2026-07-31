"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Close, Flag, Menu } from "./Icons";

const links = [
  ["Home", "/"], ["Live race", "/live"], ["Play Challenge", "/race-challenge"], ["Experiences", "/experiences"], ["Pricing", "/pricing"], ["Events", "/events"], ["Tournaments", "/tournaments"], ["Leaderboard", "/leaderboard"], ["Track", "/track"], ["More", "/about"],
];

export default function Header() {
  const pathname = usePathname(); const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const listener = () => setScrolled(window.scrollY > 12); listener(); window.addEventListener("scroll", listener); return () => window.removeEventListener("scroll", listener); }, []);
  useEffect(() => setOpen(false), [pathname]);
  return <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}><div className="header-track"><span/><span/><span/></div><div className="container header-inner">
    <Link href="/" className="brand" aria-label="Sparkrive Karting home"><span className="brand-mark"><Flag /></span><span className="brand-text">SPARKRIVE <i>KARTING</i></span></Link>
    <nav className="desktop-nav" aria-label="Primary navigation">{links.map(([label, href]) => <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>)}</nav>
    <div className="header-cta"><Link href="/booking" className="button button-sm">Book now <span>↗</span></Link><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open}>{open ? <Close /> : <Menu />}</button></div>
  </div><div className={`mobile-nav ${open ? "is-open" : ""}`}>{links.map(([label, href], index) => <Link key={href} style={{ transitionDelay: `${index * 35}ms` }} href={href} className={pathname === href ? "active" : ""}>{label}</Link>)}<Link href="/account" className="mobile-account-link">Driver dashboard</Link><Link href="/booking" className="button">Reserve your grid <span>↗</span></Link></div></header>;
}
