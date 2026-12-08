import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "./supabase-admin";

/**
 * Organiser sessions.
 *
 * The password is checked by Supabase Auth at sign-in. We then issue our own
 * signed, httpOnly cookie that says which organiser this is and when it expires.
 * On EVERY request we re-check the organiser in the database, so switching
 * someone off in the Organisers page takes effect immediately.
 */

export const SESSION_COOKIE = "forge_organiser";
const SESSION_HOURS = 12;

export type Organiser = {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "checkin";
};

function signingKey(): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  // Derived from the server secret, so no extra setting is needed.
  return createHash("sha256").update("forge-organiser-session:" + secret).digest();
}

function sign(payload: string): string {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

export function createSessionValue(userId: string): { value: string; maxAge: number } {
  const exp = Math.floor(Date.now() / 1000) + SESSION_HOURS * 3600;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString("base64url");
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

function readSessionValue(value: string | undefined): string | null {
  if (!value) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { uid: string; exp: number };
    if (typeof uid !== "string" || typeof exp !== "number" || exp * 1000 < Date.now()) return null;
    return uid;
  } catch {
    return null;
  }
}

/** The signed-in, active organiser — or null. */
export async function getOrganiser(): Promise<Organiser | null> {
  await connection(); // always evaluated per request (reads the clock and the database)
  const store = await cookies();
  const uid = readSessionValue(store.get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  const { data } = await supabaseAdmin()
    .from("admin_users")
    .select("id, email, full_name, role, active")
    .eq("id", uid)
    .maybeSingle<{ id: string; email: string; full_name: string; role: "admin" | "checkin"; active: boolean }>();
  if (!data || !data.active) return null;
  return { id: data.id, email: data.email, fullName: data.full_name, role: data.role };
}

/** For pages: sends anyone not allowed to the sign-in page. */
export async function requireOrganiser(role?: "admin"): Promise<Organiser> {
  const organiser = await getOrganiser();
  if (!organiser) redirect("/admin/login");
  if (role === "admin" && organiser.role !== "admin") redirect("/admin/checkin");
  return organiser;
}

/** For actions and downloads: returns null instead of redirecting. */
export async function organiserOrNull(role?: "admin"): Promise<Organiser | null> {
  const organiser = await getOrganiser();
  if (!organiser) return null;
  if (role === "admin" && organiser.role !== "admin") return null;
  return organiser;
}
