"use client";

import { useEffect, useState } from "react";

export default function HeroMotionBackdrop() {
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setPulse((value) => !value), 7600);
    return () => window.clearInterval(timer);
  }, []);
  return <div className={`hero-motion-backdrop ${pulse ? "is-pulsing" : ""}`} aria-hidden="true">
    <span className="hero-photo hero-photo-base" />
    <span className="hero-photo hero-photo-shift" />
    <i className="hero-scan hero-scan-one" />
    <i className="hero-scan hero-scan-two" />
    <i className="hero-light-sweep" />
    <i className="hero-grain" />
  </div>;
}
