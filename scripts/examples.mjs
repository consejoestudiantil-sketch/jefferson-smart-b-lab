import { createClient } from "@supabase/supabase-js";

const command = process.argv[2];
const url = process.env.SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret || process.env.SHOW_EXAMPLES !== "true" || !["add", "remove"].includes(command)) {
  throw new Error("Configura un Supabase de pruebas con SHOW_EXAMPLES=true en .env.local.");
}
const db = createClient(url, secret, { auth: { persistSession: false } });
const examples = [
  { id: "f0000000-0000-4000-8000-000000000001", title: "Bootcamp de ejemplo 1", capacity: 1 },
  { id: "f0000000-0000-4000-8000-000000000002", title: "Bootcamp de ejemplo 2", capacity: 3 },
];
const result = command === "add"
  ? await db.from("bootcamps").upsert(examples.map(camp => ({
      ...camp, is_example: true, published: true, registration_enabled: true,
    })), { ignoreDuplicates: true })
  : await db.from("bootcamps").delete().eq("is_example", true);
if (result.error) throw new Error("No se pudieron actualizar los datos de ejemplo.");
console.log(command === "add" ? "Ejemplos cargados." : "Ejemplos eliminados.");
