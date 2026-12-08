"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { supabaseAdmin, cleanSupabaseUrl, RECEIPTS_BUCKET } from "@/lib/supabase-admin";
import { SESSION_COOKIE, createSessionValue, organiserOrNull } from "@/lib/admin-session";

type Result = { ok: true; message?: string; groupName?: string | null } | { ok: false; message: string };

/* ----------------------------- Sign in / out ----------------------------- */

export async function signIn(_prev: Result | null, formData: FormData): Promise<Result> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "Enter your email and password." };

  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)!;
  const anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await anon.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, message: "That email and password don't match an organiser account." };

  const { data: organiser } = await supabaseAdmin()
    .from("admin_users")
    .select("id, active")
    .eq("id", data.user.id)
    .maybeSingle<{ id: string; active: boolean }>();
  if (!organiser || !organiser.active) {
    return { ok: false, message: "This account doesn't have organiser access. Ask an Admin to add you." };
  }

  const session = createSessionValue(organiser.id);
  (await cookies()).set(SESSION_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.maxAge,
  });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ------------------------------- Payments -------------------------------- */

function friendlyPaymentError(message: string): string {
  if (message.includes("AMOUNT_TOO_LOW")) return "The amount you saw is less than the amount due. Reject it, or check again.";
  if (message.includes("SUBMISSION_ALREADY_REVIEWED")) return "Someone has already reviewed this payment. Refresh the page.";
  if (message.includes("ALREADY_CONFIRMED")) return "This registration is already confirmed.";
  if (message.includes("REGISTRATION_CANCELLED")) return "This registration was cancelled.";
  if (message.includes("payment_submissions_reference_once"))
    return "That transaction reference was already used to confirm another registration.";
  if (message.includes("NOT_AUTHORISED")) return "Only Admins can do this.";
  return "Something went wrong. Please try again.";
}

export async function confirmPayment(submissionId: string, amountNaira: number): Promise<Result> {
  const me = await organiserOrNull("admin");
  if (!me) return { ok: false, message: "Only Admins can confirm payments. Please sign in again." };
  if (!z.guid().safeParse(submissionId).success) return { ok: false, message: "Invalid payment." };
  if (!Number.isInteger(amountNaira) || amountNaira <= 0 || amountNaira > 10_000_000) {
    return { ok: false, message: "Enter the amount you saw in OPay, in naira." };
  }
  const { data, error } = await supabaseAdmin()
    .rpc("confirm_payment", {
      p_submission_id: submissionId,
      p_admin_id: me.id,
      p_amount_received_kobo: amountNaira * 100,
    })
    .single<{ ticket_id: string; already_confirmed: boolean; group_name: string | null }>();
  if (error || !data) {
    console.error("confirm_payment failed", error);
    return { ok: false, message: friendlyPaymentError(error?.message ?? "") };
  }
  if (data.already_confirmed)
    return { ok: true, groupName: data.group_name, message: "This was already confirmed — nothing changed." };
  return {
    ok: true,
    groupName: data.group_name,
    message: data.group_name ? `Confirmed — placed in ${data.group_name}. Ticket is ready.` : "Confirmed. Ticket is ready.",
  };
}

export async function rejectPayment(submissionId: string, reason: string): Promise<Result> {
  const me = await organiserOrNull("admin");
  if (!me) return { ok: false, message: "Only Admins can reject payments. Please sign in again." };
  if (!z.guid().safeParse(submissionId).success) return { ok: false, message: "Invalid payment." };
  const why = reason.trim();
  if (why.length < 3 || why.length > 300) return { ok: false, message: "Please give a short reason the attendee will see." };
  const { error } = await supabaseAdmin().rpc("reject_payment", {
    p_submission_id: submissionId,
    p_admin_id: me.id,
    p_reason: why,
  });
  if (error) {
    console.error("reject_payment failed", error);
    return { ok: false, message: friendlyPaymentError(error.message) };
  }
  return { ok: true, message: "Rejected. The attendee will see your reason and can upload again." };
}

/** A 5-minute private link to view one screenshot. */
export async function receiptViewUrl(path: string): Promise<Result & { url?: string }> {
  const me = await organiserOrNull("admin");
  if (!me) return { ok: false, message: "Please sign in again." };
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z]{3,4}$/.test(path)) return { ok: false, message: "Invalid file." };
  const { data, error } = await supabaseAdmin().storage.from(RECEIPTS_BUCKET).createSignedUrl(path, 300);
  if (error || !data) return { ok: false, message: "Couldn't open the screenshot." };
  return { ok: true, url: data.signedUrl };
}

/* ------------------------------ Organisers ------------------------------- */

const organiserSchema = z.object({
  fullName: z.string().trim().min(2, "Enter their name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  role: z.enum(["admin", "checkin"]),
  password: z.string().min(8, "Temporary password must be at least 8 characters").max(72),
});

async function findAuthUserIdByEmail(email: string): Promise<string | null> {
  const admin = supabaseAdmin();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const hit = data.users.find((u) => u.email?.toLowerCase() === email);
    if (hit) return hit.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

export async function addOrganiser(_prev: Result | null, formData: FormData): Promise<Result> {
  const me = await organiserOrNull("admin");
  if (!me) return { ok: false, message: "Only Admins can add organisers." };
  const parsed = organiserSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    role: formData.get("role"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
  const v = parsed.data;
  const admin = supabaseAdmin();

  let userId: string | null = null;
  const created = await admin.auth.admin.createUser({ email: v.email, password: v.password, email_confirm: true });
  if (created.data.user) {
    userId = created.data.user.id;
  } else {
    // Already has a sign-in account: reuse it and set the new temporary password.
    userId = await findAuthUserIdByEmail(v.email);
    if (!userId) return { ok: false, message: "Couldn't create that account. Please try again." };
    await admin.auth.admin.updateUserById(userId, { password: v.password });
  }

  const { error } = await admin
    .from("admin_users")
    .upsert({ id: userId, email: v.email, full_name: v.fullName, role: v.role, active: true }, { onConflict: "id" });
  if (error) {
    console.error("add organiser failed", error);
    return { ok: false, message: "Couldn't save that organiser. Please try again." };
  }
  await admin.from("audit_log").insert({
    actor_id: me.id,
    action: "add_organiser",
    entity: "admin_user",
    entity_id: userId,
    details: { email: v.email, role: v.role },
  });
  return { ok: true, message: `${v.fullName} can now sign in at /admin with that email and temporary password.` };
}

export async function updateOrganiser(
  id: string,
  change: { active?: boolean; role?: "admin" | "checkin" },
): Promise<Result> {
  const me = await organiserOrNull("admin");
  if (!me) return { ok: false, message: "Only Admins can change organisers." };
  if (!z.guid().safeParse(id).success) return { ok: false, message: "Invalid organiser." };
  if (id === me.id) return { ok: false, message: "You can't change your own access." };
  const patch: Record<string, unknown> = {};
  if (typeof change.active === "boolean") patch.active = change.active;
  if (change.role === "admin" || change.role === "checkin") patch.role = change.role;
  if (Object.keys(patch).length === 0) return { ok: false, message: "Nothing to change." };
  const admin = supabaseAdmin();
  const { error } = await admin.from("admin_users").update(patch).eq("id", id);
  if (error) return { ok: false, message: "Couldn't update that organiser." };
  await admin.from("audit_log").insert({
    actor_id: me.id,
    action: "update_organiser",
    entity: "admin_user",
    entity_id: id,
    details: patch,
  });
  return { ok: true };
}
