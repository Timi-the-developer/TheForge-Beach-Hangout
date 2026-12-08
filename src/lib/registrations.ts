import "server-only";
import { supabaseAdmin } from "./supabase-admin";

export type RegistrationStatus =
  | "awaiting_payment"
  | "pending_verification"
  | "confirmed"
  | "rejected"
  | "cancelled";

export type PublicRegistration = {
  id: string;
  category: "general" | "vip";
  code: string;
  fullName: string;
  email: string;
  childCount: number;
  children: string[];
  tableCount: number;
  amountDueNaira: number;
  status: RegistrationStatus;
  statusNote: string | null;
  groupName: string | null;
  createdAt: string;
  latestSubmission: { reference: string | null; submittedAt: string } | null;
  ticket: { code: string; qrToken: string; issuedAt: string } | null;
};

type Row = {
  id: string;
  category: "general" | "vip";
  code: string;
  full_name: string;
  email: string;
  child_count: number;
  vip_table_count: number;
  amount_due_kobo: number;
  status: RegistrationStatus;
  status_note: string | null;
  created_at: string;
  jehovah_groups: { name: string } | null;
  registration_children: { position: number; full_name: string }[];
  payment_submissions: { transaction_reference: string | null; created_at: string }[];
  tickets:
    | { ticket_code: string; qr_token: string; issued_at: string }
    | { ticket_code: string; qr_token: string; issued_at: string }[]
    | null;
};

/** Looks up a registration by its private status-page token. */
export async function getRegistrationByToken(token: string): Promise<PublicRegistration | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const { data, error } = await supabaseAdmin()
    .from("registrations")
    .select(
      `id, category, code, full_name, email, child_count, vip_table_count, amount_due_kobo,
       status, status_note, created_at,
       jehovah_groups ( name ),
       registration_children ( position, full_name ),
       payment_submissions ( transaction_reference, created_at ),
       tickets ( ticket_code, qr_token, issued_at )`,
    )
    .eq("status_token", token)
    .maybeSingle<Row>();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const t = Array.isArray(data.tickets) ? data.tickets[0] : data.tickets;
  const subs = [...data.payment_submissions].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    id: data.id,
    category: data.category,
    code: data.code,
    fullName: data.full_name,
    email: data.email,
    childCount: data.child_count,
    children: [...data.registration_children]
      .sort((a, b) => a.position - b.position)
      .map((c) => c.full_name),
    tableCount: data.vip_table_count,
    amountDueNaira: data.amount_due_kobo / 100,
    status: data.status,
    statusNote: data.status_note,
    groupName: data.jehovah_groups?.name ?? null,
    createdAt: data.created_at,
    latestSubmission: subs[0]
      ? { reference: subs[0].transaction_reference, submittedAt: subs[0].created_at }
      : null,
    ticket:
      data.status === "confirmed" && t ? { code: t.ticket_code, qrToken: t.qr_token, issuedAt: t.issued_at } : null,
  };
}

/** Turns database error codes into friendly messages. */
export function friendlyDbError(message: string): string {
  if (message.includes("REGISTRATION_CLOSED")) return "Registration is now closed.";
  if (message.includes("VIP_TABLES_SOLD_OUT")) return "Sorry, there are not enough VIP tables left for this request.";
  if (message.includes("INVALID_CHILD_COUNT")) return "Please check the number of children.";
  if (message.includes("CHILD_NAMES_MISMATCH")) return "Please enter a name for each child.";
  if (message.includes("INVALID_TABLE_COUNT")) return "Please check the number of tables.";
  if (message.includes("REGISTRATION_NOT_FOUND")) return "We couldn't find this registration.";
  if (message.includes("PROOF_NOT_ALLOWED_IN_STATUS_PENDING_VERIFICATION"))
    return "We've already received your payment details and are checking them.";
  if (message.includes("PROOF_NOT_ALLOWED_IN_STATUS_CONFIRMED")) return "Your payment is already confirmed.";
  if (message.includes("PROOF_NOT_ALLOWED")) return "Payment details can't be submitted for this registration.";
  return "Something went wrong. Please try again in a moment.";
}
