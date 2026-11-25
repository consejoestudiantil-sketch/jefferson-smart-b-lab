import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { tracks, trackTitle, november } from "../src/lib/november.ts";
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
    await left.query(await readFile(new URL("../supabase/migrations/202611250001_grade_program.sql", import.meta.url), "utf8"));
    await left.query(await readFile(new URL("../supabase/migrations/202611250002_noveno_salones.sql", import.meta.url), "utf8"));
    const program = await left.query("select * from bootcamps where required_grade is not null order by id");
    assert.equal(program.rowCount, tracks.length);
    for (const [index, row] of program.rows.entries()) {
      const track = tracks[index];
      assert.deepEqual([row.id, row.required_grade, row.title, row.description, row.location],
        [track.id, track.grade, trackTitle(track), track.partner, track.location]);
      assert.equal(+row.starts_at, Date.parse(november.start));
      assert.equal(+row.closes_at, Date.parse(november.end));
      assert.equal(row.capacity, null);
      assert.ok(row.published && row.registration_enabled && !row.is_example);
    }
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

    // Keep eligibility tests independent of the calendar date of the run.
    await left.query("update bootcamps set closes_at = now() + interval '1 day' where required_grade is not null");
    const tenth = tracks.find(track => track.grade === "10°");
    assert.equal(await change(left, remaining, tenth.id), "wrong_grade");
    await left.query("update profiles set grade = '10°' where id = $1", [remaining]);
    assert.equal(await change(left, remaining, tenth.id), "enrolled");
    await assert.rejects(left.query("update profiles set grade = '11°' where id = $1", [remaining]),
      { message: "enrolled_grade_conflict" });
    assert.equal(await change(left, remaining, tracks[0].id, tenth.id), "wrong_grade");
    assert.equal(await change(left, remaining, null, tenth.id), "cancelled");
    await left.query("update profiles set grade = '11°' where id = $1", [remaining]);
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
