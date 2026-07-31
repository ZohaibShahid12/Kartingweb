"use client";
import { useState } from "react";
import { ChevronDown } from "./Icons";

type Item = [string, string];
export default function FAQ({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="faq-list">{items.map(([question, answer], index) => <article className={`faq-item ${open === index ? "is-open" : ""}`} key={question}>
    <button onClick={() => setOpen(open === index ? null : index)} aria-expanded={open === index}><span>{question}</span><ChevronDown /></button>
    <div className="faq-answer"><p>{answer}</p></div>
  </article>)}</div>;
}
