import Link from "next/link";
import { copy } from "@/lib/copy";
import { type Bootcamp, formatDate } from "@/lib/bootcamps";
import { gradeLabel, tracks } from "@/lib/november";
import { Icon } from "./visuals";

export function BootcampList({ bootcamps }: { bootcamps: Bootcamp[] }) {
  if (!bootcamps.length) return <p>{copy.emptyBootcamps}</p>;
  const order = (id: string) => tracks.findIndex(track => track.id === id);
  return <ul className="track-grid">{[...bootcamps].sort((a,b) => {
    if (order(a.id) >= 0 && order(b.id) >= 0) return order(a.id) - order(b.id);
    return (a.starts_at ?? "~").localeCompare(b.starts_at ?? "~");
  }).map(camp => {
    const track = tracks.find(track => track.id === camp.id);
    return <li className="program-card track-card" key={camp.id}>
      {track && <span className="grade-label">Grado <b>{gradeLabel(track.grade)}</b></span>}
      <div><h3>{track ? camp.description : camp.title}</h3>
      <p>{track ? (camp.location ?? "Salones por confirmar") : camp.description}</p>
      {!track && <p>{camp.starts_at ? formatDate(camp.starts_at) : copy.noDate} · {camp.location ?? copy.noLocation}</p>}
      {camp.spots !== null && <p>{copy.spots(camp.spots)}</p>}</div>
      <Link className="text-action" href={`/bootcamps/${camp.id}`}>Ver jornada <Icon name="arrow"/><span className="sr-only">{camp.title}</span></Link>
    </li>;
  })}</ul>;
}
