import Image from "next/image";
import Link from "next/link";
import { copy, sections } from "@/lib/copy";
import { BootcampList } from "./bootcamp-list";
import { upcomingBootcamps } from "@/lib/bootcamps";
import { november, tracks } from "@/lib/november";
import { Icon, Orbits, sectionArt } from "./visuals";

export const dynamic = "force-dynamic";

export default async function Home() {
  const upcoming = await upcomingBootcamps();
  const other = upcoming.filter(camp => !tracks.some(track => track.id === camp.id));
  return <>
    <section className="band home-band"><Orbits/><div className="shell home-hero">
      <div className="hero-copy stack"><p className="eyebrow">{copy.school} · {copy.city}</p>
        <h1>{copy.concept}</h1><p lang="en" className="motto">{copy.motto}</p>
        <p className="event-date"><Icon name="calendar"/>Evento principal · {copy.event}</p>
        <Link className="button" href="/bootcamps">{copy.cta}<Icon name="arrow"/></Link>
      </div>
      <div className="brand-field"><Image src="/marca/logo-principal.svg" width={2000} height={2000} alt={copy.name} unoptimized preload/></div>
    </div></section>
    <div className="shell content flow">
      <section className="feature"><div className="date-stamp"><b>30</b><span>NOV</span></div>
        <div><p className="eyebrow">High School · 2026</p><h2>Primer bootcamp</h2><p>{november.time} · Jornadas de 9.º a 12.º</p></div>
        <Link className="text-action" href="/bootcamps">Ver programa e inscripción <Icon name="arrow"/></Link>
      </section>
      <section className="stack"><h2>Explora Smart B-Lab</h2><div className="tiles">
        {sections.map(([label,path],i) => <Link className="tile" key={path} href={path}><Icon name={sectionArt[i][0]}/><strong>{label}</strong><span>{sectionArt[i][1]}</span><Icon name="arrow"/></Link>)}
      </div></section>
      {other.length > 0 && <section className="stack"><h2>Próximos bootcamps</h2><BootcampList bootcamps={other}/></section>}
    </div>
  </>;
}
