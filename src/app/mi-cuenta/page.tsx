import Link from "next/link";
import { copy } from "@/lib/copy";
import { currentProfile } from "@/lib/session";
import { db, checked } from "@/lib/db";
import { returnPath } from "@/lib/paths";
import { canChangeEnrollment, enrollments, formatDate } from "@/lib/bootcamps";
import { Status } from "@/app/status";
import { saveProfile, logout, deleteAccount, changeEnrollment } from "@/app/actions";

export const metadata = { title: copy.account, robots: { index: false, follow: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ estado?: string; volver?: string }> }) {
  const query = await searchParams;
  const next = returnPath(query.volver);
  const profile = await currentProfile();
  const grades: string[] = profile ? checked(await db().from("settings").select("grades").single()).grades : [];
  const active = profile ? await enrollments(profile.id) : [];

  return (
    <section className="shell content stack">
      <h1>{copy.account}</h1>
      <Status state={query.estado} />
      {!profile ? <>
        <p>{copy.googleHint}</p>
        <a className="button" href={`/auth/google?volver=${encodeURIComponent(next)}`}>{copy.google}</a>
      </> : <>
        <p>{profile.email}</p>
        <form className="stack" action={saveProfile}>
          <input name="volver" type="hidden" value={next} />
          <label className="field">{copy.nameLabel}<input name="name" required maxLength={120} defaultValue={profile.name} autoComplete="name" /></label>
          <label className="field">{copy.grade}
            <select name="grade" defaultValue={profile.grade ?? ""} required>
              <option value="" disabled>{copy.gradePlaceholder}</option>
              {grades.map(grade => <option key={grade}>{grade}</option>)}
            </select>
          </label>
          {!profile.consent_at && <>
            <label className="check"><input name="consent" type="checkbox" required />{copy.consent}</label>
            <Link className="body-link" href="/privacidad">{copy.privacy}</Link>
          </>}
          <button className="button">{copy.save}</button>
        </form>
        <h2>{copy.myEnrollments}</h2>
        {!active.length ? <p>{copy.emptyEnrollments}</p> : <ul className="stack">
          {active.map(item => {
            const camp = item.bootcamps;
            const editable = canChangeEnrollment(camp);
            return <li className="card stack" key={item.bootcamp_id}>
              <h3>{camp.title}</h3>
              <p>{formatDate(item.created_at)}</p>
              <form action={changeEnrollment}>
                <input type="hidden" name="previous" value={item.bootcamp_id} />
                <button className="button secondary" disabled={!editable}>{editable ? copy.cancel : copy.signUpClosed}</button>
              </form>
            </li>;
          })}
        </ul>}
        <Link className="body-link" href="/bootcamps">{active.length ? copy.change : copy.bootcamps}</Link>
        <form action={logout}><button className="button secondary">{copy.logout}</button></form>
        <form className="stack" action={deleteAccount}>
          <label className="check"><input type="checkbox" name="confirm" required />{copy.confirmDelete}</label>
          <button className="button danger">{copy.delete}</button>
        </form>
      </>}
    </section>
  );
}
