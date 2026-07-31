import { ReactNode } from "react";

type Props = { eyebrow: string; title: string; copy: string; image: string; children?: ReactNode };

export default function PageHero({ eyebrow, title, copy, image, children }: Props) {
  return <section className="page-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(4,4,4,.94), rgba(4,4,4,.55), rgba(4,4,4,.72)), url(${image})` }}>
    <div className="racing-stripe stripe-one" /><div className="racing-stripe stripe-two" />
    <div className="container page-hero-content">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{copy}</p>
      {children}
    </div>
  </section>;
}
