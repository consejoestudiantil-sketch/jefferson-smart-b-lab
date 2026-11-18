import "server-only";
import { createClient } from "@supabase/supabase-js";

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Falta configurar Supabase");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function configured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export function checked<T>(result: { data: T; error: unknown }): NonNullable<T> {
  if (result.error || result.data == null) throw new Error("No se pudo consultar Supabase");
  return result.data;
}
