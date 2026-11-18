import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { configured, db, checked } from "./db";

export const sessionCookie = "smartblab_session";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueSession(profileId: string) {
  const token = randomBytes(32).toString("base64url");
  const maxAge = 60 * 60 * 24 * 7;
  checked(await db().from("site_sessions").insert({
    token_hash: digest(token),
    profile_id: profileId,
    expires_at: new Date(Date.now() + maxAge * 1000).toISOString(),
  }).select("token_hash").single());
  (await cookies()).set(sessionCookie, token, { ...cookieOptions, maxAge });
}

export async function currentProfile() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !configured()) return null;
  const result = await db().from("site_sessions").select(
    "profiles(id,email,name,grade,consent_at,role)",
  ).eq("token_hash", digest(token)).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (result.error) throw new Error("No se pudo cargar la sesión");
  const profile = result.data?.profiles as unknown as {
    id: string; email: string; name: string; grade: string | null;
    consent_at: string | null; role: string;
  } | null | undefined;
  if (!profile) return null;
  const settings = checked(await db().from("settings").select("allowed_domains").single());
  return (settings.allowed_domains as string[]).includes(profile.email.split("@")[1]) ? profile : null;
}
