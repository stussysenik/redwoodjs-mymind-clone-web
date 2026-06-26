import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "./env";

let _client: SupabaseClient | null = null;

/**
 * Admin Supabase client. Prefers the service-role key (bypasses RLS) and falls
 * back to the anon key when the service role is unavailable. URL falls back to
 * the VITE-prefixed client var so a single env value works everywhere.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (_client) return _client;

  const url = getEnv("SUPABASE_URL") || getEnv("VITE_SUPABASE_URL");
  const key =
    getEnv("SUPABASE_SERVICE_ROLE_KEY") ||
    getEnv("SUPABASE_ANON_KEY") ||
    getEnv("VITE_SUPABASE_ANON_KEY");

  if (!url || !key) {
    throw new Error(
      "Supabase env missing: set SUPABASE_URL and a service-role/anon key",
    );
  }

  _client = createClient(url, key, {
    auth: { persistSession: false },
  });
  return _client;
}
