import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import EmbeddedPostgres from "embedded-postgres";

test("Postgres garantiza cupo, máximo por persona y acceso privado", async () => {
  const dir = await mkdtemp(join(tmpdir(), "smartblab-postgres-"));
  const server = new EmbeddedPostgres({
    databaseDir: join(dir, "data"),
    port: 55000 + Math.floor(Math.random() * 9000),
    persistent: false,
    onLog: () => {},
  });
  await server.initialise();
  await server.start();
  const left = server.getPgClient();
  const right = server.getPgClient();
  try {
    await Promise.all([left.connect(), right.connect()]);
    await left.query(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key);
    `);
    await left.query(await readFile(new URL("../supabase/migrations/202611180001_registration.sql", import.meta.url), "utf8"));
    const [alice, bob, outside, camp, campTwo, campThree] = Array.from({ length: 6 }, () => randomUUID());
    for (const [id, email] of [[alice,"a@jefferson.edu.co"], [bob,"b@jefferson.edu.co"], [outside,"c@outside.example"]]) {
      await left.query("insert into auth.users values ($1)", [id]);
      await left.query("insert into profiles (id, google_sub, email, name, grade, consent_at) values ($1,$2,$3,'Prueba','1°',now())", [id,id,email]);
    }
    for (const [id, capacity] of [[camp,1], [campTwo,8], [campThree,8]]) {
      await left.query("insert into bootcamps (id,title,capacity,published,registration_enabled) values ($1,'Bootcamp de ejemplo',$2,true,true)", [id, capacity]);
    }
    async function change(connection, person, target, previous = null) {
      const result = await connection.query("select change_enrollment($1,$2,$3) as status", [person,target,previous]);
      return result.rows[0].status;
    }

    assert.equal(await change(left, outside, camp), "profile_required");
    const lastSpot = await Promise.all([change(left, alice, camp), change(right, bob, camp)]);
    assert.deepEqual(lastSpot.toSorted(), ["enrolled","full"]);
    const winner = lastSpot[0] === "enrolled" ? alice : bob;
    const remaining = winner === alice ? bob : alice;
    const twoTabs = await Promise.all([change(left, remaining, campTwo), change(right, remaining, campThree)]);
    assert.deepEqual(twoTabs.toSorted(), ["enrolled","limit"]);
    const selected = twoTabs[0] === "enrolled" ? campTwo : campThree;
    const alternative = selected === campTwo ? campThree : campTwo;
    assert.equal(await change(left, remaining, camp, selected), "full");
    assert.equal(await change(left, remaining, alternative, selected), "enrolled");
    assert.equal(await change(left, remaining, null, alternative), "cancelled");
    assert.equal(await change(left, winner, camp), "enrolled");
    assert.equal((await left.query("select count(*) as n from enrollments")).rows[0].n, "1");
    const dates = await left.query("select spots from list_bootcamps() where id = $1", [camp]);
    assert.equal(dates.rows[0].spots, "0");

    for (const role of ["anon", "authenticated"]) {
      await left.query(`set role ${role}`);
      for (const table of ["profiles","enrollments","site_sessions"]) {
        await assert.rejects(left.query(`select * from ${table}`), { code: "42501" });
      }
      await assert.rejects(change(left, winner, null, camp), { code: "42501" });
      await left.query("reset role");
    }
  } finally {
    await Promise.allSettled([left.end(), right.end()]);
    await server.stop();
  }
});
