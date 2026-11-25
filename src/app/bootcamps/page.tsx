import { copy } from "@/lib/copy";
import { listBootcamps } from "@/lib/bootcamps";
import { november } from "@/lib/november";
import { BootcampList } from "../bootcamp-list";
import { InternationalProgram, DateBand } from "../program";
import { Orbits } from "../visuals";

export const metadata = { title: copy.bootcamps };
export const dynamic = "force-dynamic";

export default async function Bootcamps() {
  return <>
    <header className="band"><Orbits/><div className="shell band-content stack">
      <p className="eyebrow">High School · Colegio Jefferson</p>
      <h1>Primer bootcamp</h1><DateBand/>
    </div></header>
    <div className="shell content flow">
      <section className="stack"><h2>Inscripción por grado</h2><p>Abre la jornada de tu grado e ingresa con tu correo institucional. Una inscripción cubre los talleres y las rotaciones de tu grado.</p>
        <BootcampList bootcamps={await listBootcamps()}/><p className="note">{november.instructions}</p>
      </section><InternationalProgram/>
    </div>
  </>;
}
