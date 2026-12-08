import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * Server-only database client. Uses the secret service-role key, which
 * bypasses row-level security — so it must never be imported in browser code.
 */
export function supabaseAdmin(): SupabaseClient {
  if (client) return client;
  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not set");
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export const RECEIPTS_BUCKET = "receipts";

/** Accepts a pasted URL with extra paths or spaces and keeps only https://<project>.supabase.co */
export function cleanSupabaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return raw;
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return raw.trim();
  }
}
