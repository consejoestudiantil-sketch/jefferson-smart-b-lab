import assert from "node:assert/strict";
import test from "node:test";
import { institutionalIdentity } from "../src/lib/google.ts";
import { returnPath } from "../src/lib/paths.ts";

const domains = ["jefferson.edu.co"];
const base = { sub: "test-subject", email: "prueba@jefferson.edu.co", hd: domains[0], email_verified: true, nonce: "known" };

test("Google institucional exige dominio firmado, correo verificado y nonce", () => {
  assert.equal(institutionalIdentity(base, domains, "known")?.email, base.email);
  for (const changes of [
    { hd: undefined }, { hd: "otro.example" }, { email_verified: false },
    { email: "prueba@otro.example" }, { nonce: "other" },
  ]) {
    assert.equal(institutionalIdentity({ ...base, ...changes }, domains, "known"), null);
  }
});

test("el regreso del ingreso se limita a rutas internas de inscripción", () => {
  assert.equal(returnPath("/bootcamps"), "/bootcamps");
  assert.equal(returnPath("//otro.example"), "/mi-cuenta");
  assert.equal(returnPath("/panel"), "/mi-cuenta");
});
