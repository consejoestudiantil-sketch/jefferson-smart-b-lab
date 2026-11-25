import { notFound } from "next/navigation";
import Link from "next/link";
import { copy, sections } from "@/lib/copy";
import { tracks, trackTitle, international, november } from "@/lib/november";
import { Icon, Orbits, sectionArt } from "../visuals";

export function generateStaticParams() {
  return sections.map(([, path]) => ({ section: path.slice(1) }));
}
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: sections.find(([, path]) => path === `/${section}`)?.[0] };
}

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const index = sections.findIndex(([, path]) => path === `/${section}`);
  if (index < 0) notFound();
  return <>
    <header className="band"><Orbits/><div className="shell band-content stack"><p className="eyebrow">{copy.name}</p><h1>{sections[index][0]}</h1></div></header>
    <div className="shell content flow">
      {index === 0 ? <section className="stack"><h2>Fechas clave</h2><ol className="timeline">
        <li><strong>Primer bootcamp · {november.date}</strong><p>{november.time}</p><Link className="text-action" href="/bootcamps">Consultar programa <Icon name="arrow"/></Link></li>
        <li><strong>Viaje a Silicon Valley</strong><p>Febrero de 2027</p></li>
        <li><strong>Evento principal</strong><p>{copy.event}</p></li>
      </ol><h2>Anuncios y galería</h2><p className="note">{copy.loadingContent}</p></section>
      : index === 1 ? <><section className="stack"><p className="eyebrow">Primer bootcamp</p><h2>Universidades nacionales</h2><div className="intl-grid">{tracks.filter(t => t.grade !== "9°").map(t => <article className="program-card stack" key={t.id}><h3>{t.partner}</h3><Link className="text-action" href={`/bootcamps/${t.id}`}>{trackTitle(t)} <Icon name="arrow"/></Link></article>)}</div></section>
        <section className="stack"><h2>Universidades internacionales</h2><ul className="timeline">{international.map(i => <li key={i.partner}><strong>{i.partner}</strong><p>{i.workshop}</p></li>)}</ul><Link className="text-action" href="/bootcamps">Ver el programa <Icon name="arrow"/></Link></section></>
      : <section className="empty-panel stack"><Icon name={sectionArt[index][0]}/><h2>Próximamente</h2><p>{index === 3 ? "El Shark Tank de Elementary hace parte del Jefferson Smart B-Lab." : "Pronto publicaremos los perfiles de las empresas y los institutos invitados."}</p></section>}
    </div>
  </>;
}
