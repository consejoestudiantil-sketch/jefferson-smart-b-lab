"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, checked } from "@/lib/db";
import { currentProfile, digest, sessionCookie } from "@/lib/session";
import { showExamples } from "@/lib/bootcamps";
import { returnPath, uuid } from "@/lib/paths";

function accountState(state: string, next = "/mi-cuenta"): never {
  redirect(`/mi-cuenta?estado=${state}&volver=${encodeURIComponent(next)}`);
}

export async function saveProfile(form: FormData) {
  const next = returnPath(form.get("volver"));
  const profile = await currentProfile();
  if (!profile) accountState("ingreso", next);

  const name = form.get("name");
  const grade = form.get("grade");
  const settings = checked(await db().from("settings").select("grades").single());
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120 ||
      typeof grade !== "string" || !settings.grades.includes(grade) ||
      (!profile.consent_at && form.get("consent") !== "on")) {
    accountState("invalid", next);
  }

  const result = await db().from("profiles").update({
    name: name.trim(), grade, consent_at: profile.consent_at ?? new Date().toISOString(),
  }).eq("id", profile.id);
  if (result.error?.message === "enrolled_grade_conflict") accountState("enrolled_grade_conflict", next);
  if (result.error) accountState("service", next);
  if (next === "/mi-cuenta") accountState("saved");
  redirect(next);
}

export async function changeEnrollment(form: FormData) {
  const target = form.get("target");
  const previous = form.get("previous");
  const path = uuid(target) ? `/bootcamps/${target}` : "/mi-cuenta";
  if ((target !== null && !uuid(target)) || (previous !== null && !uuid(previous)) ||
      (!target && !previous)) accountState("invalid");
  const profile = await currentProfile();
  if (!profile) redirect(`/auth/google?volver=${encodeURIComponent(path)}`);
  if (!profile.consent_at || !profile.grade) accountState("profile_required", path);
  const result = await db().rpc("change_enrollment", {
    person: profile.id, target, previous, include_examples: showExamples(),
  });
  const state = result.error ? "service" : result.data;
  if (state === "enrolled" || state === "cancelled") accountState(state);
  redirect(`${path}?estado=${encodeURIComponent(state)}`);
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) {
    const result = await db().from("site_sessions").delete().eq("token_hash", digest(token));
    if (result.error) accountState("service");
  }
  jar.delete(sessionCookie);
  redirect("/");
}

export async function deleteAccount(form: FormData) {
  const profile = await currentProfile();
  if (!profile || form.get("confirm") !== "on") accountState("invalid");
  const result = await db().auth.admin.deleteUser(profile.id);
  if (result.error) accountState("service");
  (await cookies()).delete(sessionCookie);
  accountState("deleted");
}
