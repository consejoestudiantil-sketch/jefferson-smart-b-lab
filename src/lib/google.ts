import { createRemoteJWKSet, jwtVerify } from "jose";

const jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function institutionalIdentity(claims: Record<string, unknown>, domains: string[], nonce: string) {
  const email = typeof claims.email === "string" ? claims.email.toLowerCase() : "";
  const domain = typeof claims.hd === "string" ? claims.hd.toLowerCase() : "";
  const parts = email.split("@");
  if (!nonce || claims.nonce !== nonce || claims.email_verified !== true ||
      !parts[0] || parts.length !== 2 || parts[1] !== domain || !domains.includes(domain) ||
      typeof claims.sub !== "string" || !claims.sub) return null;
  return {
    sub: claims.sub,
    email,
    name: typeof claims.name === "string" ? claims.name.trim().slice(0, 120) : "",
  };
}

export async function verifyGoogle(token: string, audience: string, domains: string[], nonce: string) {
  const { payload } = await jwtVerify(token, jwks, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "iat", "sub", "nonce"],
    maxTokenAge: "10 minutes",
  });
  return institutionalIdentity(payload, domains, nonce);
}
