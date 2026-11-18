import { copy } from "@/lib/copy";

export const metadata = { title: copy.privacy };

export default function Privacy() {
  return (
    <section className="shell content stack">
      <h1>{copy.privacy}</h1>
      <p className="notice">{copy.privacyStatus}</p>
      <p>{copy.privacySummary}</p>
      <p>{copy.privacyRights} <a className="body-link" href={`mailto:${copy.email}`}>{copy.email}</a></p>
    </section>
  );
}
