import Link from "next/link";
import { practiceOfferings } from "@/lib/brand-architecture";
import s from "@/app/marketing-layout.module.css";
export default function PracticeOfferings() {
  return <section className={s.section} id="practice-offerings" aria-labelledby="practice-heading">
    <div className={s.sectionIntro}><p className={s.salesLabel}>TOPOSTITCH PRACTICE</p><h2 id="practice-heading">Build your internal 3D capabilities</h2><p>Start with the problem your team needs to solve. These disciplines can be combined in one engagement. Scope, deliverables, fees and availability are agreed before work begins.</p></div>
    <div className={s.grid}>{practiceOfferings.map(offer => <article key={offer.name} className={s.card}><h3>{offer.name}</h3><p><strong>{offer.descriptor}</strong></p><p>{offer.detail}</p></article>)}</div>
    <p>Custom engagements by inquiry. No fixed package price or ongoing capacity is implied.</p><Link className={s.button} href="/request?offer=partnership">Discuss a Practice engagement</Link>
  </section>;
}
