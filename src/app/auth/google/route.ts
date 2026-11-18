import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { returnPath } from "@/lib/paths";
import { cookieOptions } from "@/lib/session";
import { configured } from "@/lib/db";

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = process.env.APP_URL;
  if (!origin || !clientId || !process.env.GOOGLE_CLIENT_SECRET || !configured()) {
    redirect("/mi-cuenta?estado=configuracion");
  }

  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const next = returnPath(new URL(request.url).searchParams.get("volver"));
  (await cookies()).set("smartblab_oauth", JSON.stringify({ state, nonce, verifier, next }), {
    ...cookieOptions, maxAge: 600,
  });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: new URL("/auth/callback", origin).href,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    hd: "jefferson.edu.co",
  }).toString();
  redirect(url.href);
}
