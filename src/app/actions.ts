"use server";

import { randomUUID } from "node:crypto";
import { supabaseAdmin, RECEIPTS_BUCKET } from "@/lib/supabase-admin";
import { friendlyDbError } from "@/lib/registrations";
import {
  registrationSchema,
  proofSchema,
  RECEIPT_TYPES,
  RECEIPT_MAX_BYTES,
  type RegistrationInput,
  type ProofInput,
} from "@/lib/validation";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Creates a General or VIP registration. The database calculates the amount. */
export async function createRegistration(
  input: RegistrationInput,
): Promise<ActionResult<{ token: string; code: string; existing: boolean }>> {
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }
  const v = parsed.data;
  const payload =
    v.category === "general"
      ? {
          category: "general",
          idempotency_key: v.idempotencyKey,
          full_name: v.fullName,
          email: v.email,
          phone: v.phone,
          child_count: v.childCount,
          children: v.children,
          potluck_contribution: v.potluckContribution ?? null,
          additional_info: v.additionalInfo ?? null,
        }
      : {
          category: "vip",
          idempotency_key: v.idempotencyKey,
          full_name: v.fullName,
          email: v.email,
          phone: v.phone,
          vip_table_count: v.tableCount,
          vip_details: v.vipDetails ?? null,
          additional_info: v.additionalInfo ?? null,
        };

  const { data, error } = await supabaseAdmin()
    .rpc("create_registration", { p: payload })
    .single<{ code: string; status_token: string; is_existing: boolean }>();
  if (error || !data) {
    console.error("create_registration failed", error);
    return { ok: false, message: friendlyDbError(error?.message ?? "") };
  }
  return { ok: true, data: { token: data.status_token, code: data.code, existing: data.is_existing } };
}

async function findOpenRegistration(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const { data } = await supabaseAdmin()
    .from("registrations")
    .select("id, status")
    .eq("status_token", token)
    .maybeSingle<{ id: string; status: string }>();
  return data;
}

/** Gives the browser a one-time link to upload a receipt straight to private storage. */
export async function getReceiptUploadUrl(
  token: string,
  contentType: string,
  size: number,
): Promise<ActionResult<{ path: string; uploadToken: string }>> {
  if (!(RECEIPT_TYPES as readonly string[]).includes(contentType)) {
    return { ok: false, message: "Please upload a photo or screenshot (JPG, PNG) or a PDF." };
  }
  if (!Number.isFinite(size) || size <= 0 || size > RECEIPT_MAX_BYTES) {
    return { ok: false, message: "The receipt file must be smaller than 5 MB." };
  }
  const reg = await findOpenRegistration(token);
  if (!reg) return { ok: false, message: "We couldn't find this registration." };
  if (reg.status !== "awaiting_payment" && reg.status !== "rejected") {
    return { ok: false, message: friendlyDbError(`PROOF_NOT_ALLOWED_IN_STATUS_${reg.status.toUpperCase()}`) };
  }
  const ext = contentType === "application/pdf" ? "pdf" : contentType.split("/")[1].replace("jpeg", "jpg");
  const path = `${reg.id}/${randomUUID()}.${ext}`;
  const { data, error } = await supabaseAdmin().storage.from(RECEIPTS_BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    console.error("createSignedUploadUrl failed", error);
    return { ok: false, message: "Upload is not available right now. Please try again." };
  }
  return { ok: true, data: { path: data.path, uploadToken: data.token } };
}

/** Records the attendee's proof of transfer. This never confirms payment. */
export async function submitPaymentProof(input: ProofInput): Promise<ActionResult<null>> {
  const parsed = proofSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }
  const v = parsed.data;
  const reg = await findOpenRegistration(v.token);
  if (!reg) return { ok: false, message: "We couldn't find this registration." };

  // The receipt must have been uploaded into this registration's own folder.
  if (!v.receiptPath.startsWith(`${reg.id}/`)) {
    return { ok: false, message: "Please upload your receipt again." };
  }
  const { data: exists } = await supabaseAdmin().storage.from(RECEIPTS_BUCKET).exists(v.receiptPath);
  if (!exists) return { ok: false, message: "Your receipt didn't finish uploading. Please try again." };

  const { error } = await supabaseAdmin().rpc("submit_payment_proof", {
    p_status_token: v.token,
    p_reference: v.reference,
    p_sender_name: v.senderName,
    p_amount_claimed_kobo: v.amountPaid * 100,
    p_receipt_path: v.receiptPath,
  });
  if (error) {
    console.error("submit_payment_proof failed", error);
    return { ok: false, message: friendlyDbError(error.message) };
  }
  return { ok: true, data: null };
}
