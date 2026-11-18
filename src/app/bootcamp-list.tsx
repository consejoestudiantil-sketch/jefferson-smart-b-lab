import Link from "next/link";
import { copy } from "@/lib/copy";
import { type Bootcamp, formatDate } from "@/lib/bootcamps";

export function BootcampList({ bootcamps }: { bootcamps: Bootcamp[] }) {
  if (!bootcamps.length) return <p>{copy.emptyBootcamps}</p>;
  return (
    <ul className="stack">
      {bootcamps.map(camp => (
        <li className="card stack" key={camp.id}>
          <h3><Link className="body-link" href={`/bootcamps/${camp.id}`}>{camp.title}</Link></h3>
          {camp.description && <p>{camp.description}</p>}
          <p>{camp.starts_at ? formatDate(camp.starts_at) : copy.noDate} · {camp.location ?? copy.noLocation}</p>
          {camp.spots !== null && <p>{copy.spots(camp.spots)}</p>}
          {camp.registration_enabled && camp.registration_open && camp.spots !== 0
            ? <Link className="button" href={`/bootcamps/${camp.id}`}>{copy.enroll}</Link>
            : <button className="button" disabled>{
              !camp.registration_enabled ? copy.infoOnly : camp.spots === 0 ? copy.full : copy.signUpClosed
            }</button>}
        </li>
      ))}
    </ul>
  );
}
