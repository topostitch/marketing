import { disciplines } from "@/lib/brand-architecture";
import s from "@/app/marketing-layout.module.css";
export default function BrandDisciplines() {
  return <section className={s.section} aria-labelledby="disciplines-heading"><div className={s.sectionIntro}><h2 id="disciplines-heading">One company. Connected disciplines.</h2><p>Production, professional services, tools, research and reference material share one TopoStitch identity.</p></div><div className={s.grid}>{disciplines.map(d => <article className={s.card} key={d.name}><h3>{d.name}</h3><p><strong>{d.description}</strong></p><p>{d.detail}</p></article>)}</div></section>;
}
