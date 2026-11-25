import Link from "next/link";
import { notFound } from "next/navigation";
import { copy } from "@/lib/copy";
import { canChangeEnrollment, listBootcamps, enrollments, formatDate } from "@/lib/bootcamps";
import { currentProfile } from "@/lib/session";
import { tracks, gradeLabel } from "@/lib/november";
import { TrackSchedule, DateBand } from "@/app/program";
import { Orbits } from "@/app/visuals";
import { db, checked, configured } from "@/lib/db";
import { uuid } from "@/lib/paths";
import { Status } from "@/app/status";
import { changeEnrollment } from "@/app/actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ estado?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const camp = (await listBootcamps()).find(item => item.id === id);
  return { title: camp?.title ?? copy.bootcamps, description: camp?.description ?? copy.concept };
}

export default async function Bootcamp({ params, searchParams }: Props) {
  const { id } = await params;
  if (!uuid(id)) notFound();
  const camp = (await listBootcamps()).find(item => item.id === id);
  if (!camp) notFound();
  const path = `/bootcamps/${id}`;
  const state = (await searchParams).estado;
  const profile = await currentProfile();
  const active = profile ? await enrollments(profile.id) : [];
  const alreadyEnrolled = active.some(item => item.bootcamp_id === id);
  const limit = profile ? checked(await db().from("settings").select("max_enrollments").single()).max_enrollments : 1;
  const requiresSwap = active.length >= limit;
  const eligible = active.filter(item => canChangeEnrollment(item.bootcamps));

  const track = tracks.find(item => item.id === id);
  return <>
    <header className="band"><Orbits/><div className="shell band-content stack">
      <Link className="back" href="/bootcamps">← Todos los bootcamps</Link>
      <h1>{camp.title}</h1>
      {track ? <DateBand/> : <p>{camp.starts_at ? formatDate(camp.starts_at) : copy.noDate}</p>}
    </div></header>
    <div className="shell content detail-grid">
    <div className="stack"><h2>{camp.description ?? camp.title}</h2>
      <p>{camp.location ?? copy.noLocation}</p>
      {track && <TrackSchedule track={track}/>}
    </div>
    <section className="stack signup-box"><p className="eyebrow">Mi inscripción</p>
      <h2>{track ? `Jornada de ${gradeLabel(track.grade)}` : camp.title}</h2>
      <p>{track ? "Tu registro incluye el programa de tu grado." : copy.googleHint}</p>
      {camp.spots !== null && <p>{copy.spots(camp.spots)}</p>}
      <Status state={state} />
      {alreadyEnrolled ? <Link className="button secondary" href="/mi-cuenta">{copy.states.enrolled} {copy.account}</Link>
        : !configured() ? <p className="note">Puedes consultar el programa. El registro estará disponible cuando el colegio conecte el servicio de inscripción.</p>
        : track && profile?.grade && profile.grade !== track.grade ? <p className="notice">{copy.states.wrong_grade} <Link className="body-link" href="/bootcamps">{copy.bootcamps}</Link></p>
        : !camp.registration_enabled || !camp.registration_open || camp.spots === 0
          ? <button className="button" disabled>{!camp.registration_enabled ? copy.infoOnly : camp.spots === 0 ? copy.full : copy.signUpClosed}</button>
          : !profile
            ? <a className="button" href={`/auth/google?volver=${encodeURIComponent(path)}`}>{copy.enroll}</a>
            : !profile.consent_at || !profile.grade
              ? <Link className="button" href={`/mi-cuenta?volver=${encodeURIComponent(path)}`}>{copy.states.profile_required}</Link>
              : <form className="stack" action={changeEnrollment}>
                  <input type="hidden" name="target" value={id} />
                  {requiresSwap && <label className="field">
                    {copy.changeHint}
                    <select name="previous" defaultValue="" required>
                      <option value="" disabled>{copy.keep}</option>
                      {eligible.map(item => <option key={item.bootcamp_id} value={item.bootcamp_id}>{item.bootcamps.title}</option>)}
                    </select>
                  </label>}
                  <button className="button" disabled={requiresSwap && !eligible.length}>{requiresSwap ? copy.change : copy.enroll}</button>
                </form>}
    </section></div>
  </>;
}
