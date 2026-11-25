import "server-only";
import { checked, configured, db } from "./db";

import { november, tracks, trackTitle } from "./november";

export type Bootcamp = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string | null;
  location: string | null;
  registration_enabled: boolean;
  registration_open: boolean;
  spots: number | null;
};

export function showExamples() {
  return process.env.NODE_ENV === "development" && process.env.SHOW_EXAMPLES === "true";
}

export async function listBootcamps(): Promise<Bootcamp[]> {
  if (!configured()) return tracks.map(track => ({
    id: track.id, title: trackTitle(track), description: track.partner, starts_at: november.start,
    location: track.location, registration_enabled: true, registration_open: false, spots: null,
  }));
  return checked(await db().rpc("list_bootcamps", {
    include_examples: showExamples(),
  }));
}

export async function enrollments(profileId: string) {
  return checked(await db().from("enrollments")
    .select("bootcamp_id,created_at,bootcamps(title,published,registration_enabled,opens_at,closes_at)")
    .eq("profile_id", profileId)).map(row => ({
      ...row,
      bootcamps: row.bootcamps as unknown as {
        title: string; published: boolean; registration_enabled: boolean;
        opens_at: string | null; closes_at: string | null;
      },
    }));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota", dateStyle: "full", timeStyle: "short",
  }).format(new Date(value));
}

type Registration = Awaited<ReturnType<typeof enrollments>>[number]["bootcamps"];

export function canChangeEnrollment(camp: Registration) {
  const now = Date.now();
  return camp.published && camp.registration_enabled &&
    (!camp.opens_at || Date.parse(camp.opens_at) <= now) &&
    (!camp.closes_at || Date.parse(camp.closes_at) > now);
}

export async function upcomingBootcamps() {
  const camps = await listBootcamps();
  const now = Date.now();
  return camps.filter(camp => !camp.starts_at || Date.parse(camp.starts_at) >= now).slice(0, 3);
}
