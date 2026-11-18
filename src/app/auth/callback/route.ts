import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyGoogle } from "@/lib/google";
import { db, checked } from "@/lib/db";
import { issueSession } from "@/lib/session";
import { returnPath } from "@/lib/paths";

async function complete(query: URLSearchParams, raw: string) {
  const flow = JSON.parse(raw);
  const code = query.get("code");
  if (!flow.state || query.get("state") !== flow.state || !code) {
    return "/mi-cuenta?estado=ingreso";
  }
  const clientId = process.env.GOOGLE_CLIENT_ID!;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: new URL("/auth/callback", process.env.APP_URL!).href,
      grant_type: "authorization_code",
      code,
      code_verifier: flow.verifier,
    }),
    cache: "no-store",
  });
  if (!response.ok) return "/mi-cuenta?estado=ingreso";
  const { id_token: token } = await response.json();
  const client = db();
  const settings = checked(await client.from("settings").select("allowed_domains").single());
  const identity = await verifyGoogle(token, clientId, settings.allowed_domains, flow.nonce);
  if (!identity) return "/mi-cuenta?estado=dominio";

  const existing = await client.from("profiles").select("id,email,consent_at").eq("google_sub", identity.sub).maybeSingle();
  if (existing.error) throw existing.error;
  let id = existing.data?.id;
  if (!id) {
    const admins = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map(email => email.trim());
    const created = await client.auth.admin.createUser({ email: identity.email, email_confirm: true });
    if (created.error || !created.data.user) {
      const retry = await client.from("profiles").select("id").eq("google_sub", identity.sub).eq("email", identity.email).maybeSingle();
      if (!retry.data) throw created.error ?? new Error("No se pudo crear el usuario");
      id = retry.data.id;
    } else {
      id = created.data.user.id;
      const inserted = await client.from("profiles").insert({
        id, email: identity.email, google_sub: identity.sub, name: identity.name,
        role: admins.includes(identity.email) ? "admin" : "participant",
      });
      if (inserted.error) {
        await client.auth.admin.deleteUser(id!);
        throw inserted.error;
      }
    }
  } else if (existing.data?.email !== identity.email) {
    const updated = await client.auth.admin.updateUserById(id, { email: identity.email, email_confirm: true });
    if (updated.error) throw updated.error;
    const changed = await client.from("profiles").update({ email: identity.email }).eq("id", id);
    if (changed.error) throw changed.error;
  }
  await issueSession(id!);
  const next = returnPath(flow.next);
  return existing.data?.consent_at ? next : `/mi-cuenta?volver=${encodeURIComponent(next)}`;
}

export async function GET(request: Request) {
  const jar = await cookies();
  const raw = jar.get("smartblab_oauth")?.value;
  if (raw) jar.delete("smartblab_oauth");
  let next = "/mi-cuenta?estado=ingreso";
  if (raw) {
    try {
      next = await complete(new URL(request.url).searchParams, raw);
    } catch {
      // Provider responses can contain credentials or personal data.
    }
  }
  redirect(next);
}
