import { international, november, type Track } from "@/lib/november";
import { Icon } from "./visuals";

export function DateBand() {
  return <div className="date-band"><Icon name="calendar"/><div><strong>{november.date}</strong><span>{november.time} · Hora de Colombia</span></div></div>;
}

export function TrackSchedule({ track }: { track: Track }) {
  return <section className="agenda stack"><p className="eyebrow">Programa del grado</p>
    <h2>Talleres de la jornada</h2>
    <ul className="timeline">{track.sessions.map(session => <li key={session.title}><strong>{session.title}</strong><p>{session.detail}</p></li>)}</ul>
    <p className="note">{track.note}</p>
  </section>;
}

export function InternationalProgram() {
  return <section className="stack international"><p className="eyebrow">Centro Cultural y Jaguar Room</p><h2>Talleres internacionales</h2>
    <p>El colegio está definiendo qué estudiantes asistirán a estos talleres.</p>
    <div className="intl-grid">{international.map(item => <article className="program-card stack" key={item.partner}>
      <p className="eyebrow">{item.room}</p><h3>{item.partner}</h3><strong>{item.workshop}</strong><p>{item.detail}</p>
    </article>)}</div>
  </section>;
}
