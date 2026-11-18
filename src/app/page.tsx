import Image from "next/image";
import Link from "next/link";
import { copy, sections } from "@/lib/copy";
import { upcomingBootcamps } from "@/lib/bootcamps";
import { BootcampList } from "./bootcamp-list";

export const dynamic = "force-dynamic";

export default async function Home() {
  const camps = await upcomingBootcamps();
  return (
    <div className="shell">
      <section className="hero">
        <Image src="/marca/logo-principal.svg" width={2000} height={2000} alt={copy.name} unoptimized preload />
        <div className="stack">
          <p className="kicker">{copy.school} · {copy.city}</p>
          <h1>{copy.concept}</h1>
          <p lang="en">{copy.motto}</p>
          <p>{copy.event}</p>
          <Link className="button" href="/bootcamps">{copy.cta}</Link>
        </div>
      </section>
      <div className="tiles">
        {sections.map(([label, path]) => <Link className="tile" key={path} href={path}>{label}</Link>)}
      </div>
      <section className="content stack">
        <h2>{copy.bootcamps}</h2>
        <p>{copy.bootcampDate}</p>
        <BootcampList bootcamps={camps} />
      </section>
    </div>
  );
}
