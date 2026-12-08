import "server-only";
import { supabaseAdmin } from "./supabase-admin";

export type Status = "awaiting_payment" | "pending_verification" | "confirmed" | "rejected" | "cancelled";

export type Submission = {
  id: string;
  status: "submitted" | "confirmed" | "rejected";
  receiptPath: string | null;
  reference: string | null;
  senderName: string | null;
  amountReceivedNaira: number | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
};

export type AdminRegistration = {
  id: string;
  category: "general" | "vip";
  code: string;
  statusToken: string;
  fullName: string;
  email: string;
  phone: string;
  childCount: number;
  children: string[];
  tableCount: number;
  vipDetails: string | null;
  additionalInfo: string | null;
  amountDueNaira: number;
  status: Status;
  statusNote: string | null;
  groupId: number | null;
  groupName: string | null;
  confirmedAt: string | null;
  confirmedBy: string | null;
  createdAt: string;
  submissions: Submission[];
  ticket: { code: string; emailStatus: string; checkedInAt: string | null } | null;
};

type Row = {
  id: string;
  category: "general" | "vip";
  code: string;
  status_token: string;
  full_name: string;
  email: string;
  phone: string;
  child_count: number;
  vip_table_count: number;
  vip_details: string | null;
  additional_info: string | null;
  amount_due_kobo: number;
  status: Status;
  status_note: string | null;
  group_id: number | null;
  confirmed_at: string | null;
  confirmed_by: string | null;
  created_at: string;
  jehovah_groups: { name: string } | null;
  registration_children: { position: number; full_name: string }[];
  payment_submissions: {
    id: string;
    status: "submitted" | "confirmed" | "rejected";
    receipt_path: string | null;
    transaction_reference: string | null;
    sender_name: string | null;
    amount_received_kobo: number | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    review_note: string | null;
    created_at: string;
  }[];
  tickets: { ticket_code: string; email_status: string; checked_in_at: string | null }[] | { ticket_code: string; email_status: string; checked_in_at: string | null } | null;
};

export async function getOrganiserNames(): Promise<Map<string, string>> {
  const { data } = await supabaseAdmin().from("admin_users").select("id, full_name");
  return new Map((data ?? []).map((a: { id: string; full_name: string }) => [a.id, a.full_name]));
}

/** Everything the dashboard needs, in one read. Fine for an event of this size. */
export async function getAllRegistrations(): Promise<AdminRegistration[]> {
  const { data, error } = await supabaseAdmin()
    .from("registrations")
    .select(
      `id, category, code, status_token, full_name, email, phone, child_count, vip_table_count, vip_details, additional_info,
       amount_due_kobo, status, status_note, group_id, confirmed_at, confirmed_by, created_at,
       jehovah_groups ( name ),
       registration_children ( position, full_name ),
       payment_submissions ( id, status, receipt_path, transaction_reference, sender_name, amount_received_kobo,
                             reviewed_by, reviewed_at, review_note, created_at ),
       tickets ( ticket_code, email_status, checked_in_at )`,
    )
    .order("created_at", { ascending: false })
    .limit(5000)
    .returns<Row[]>();
  if (error) throw new Error(error.message);

  return (data ?? []).map((r) => {
    const ticket = Array.isArray(r.tickets) ? r.tickets[0] : r.tickets;
    return {
      id: r.id,
      category: r.category,
      code: r.code,
      statusToken: r.status_token,
      fullName: r.full_name,
      email: r.email,
      phone: r.phone,
      childCount: r.child_count,
      children: [...r.registration_children].sort((a, b) => a.position - b.position).map((c) => c.full_name),
      tableCount: r.vip_table_count,
      vipDetails: r.vip_details,
      additionalInfo: r.additional_info,
      amountDueNaira: r.amount_due_kobo / 100,
      status: r.status,
      statusNote: r.status_note,
      groupId: r.group_id,
      groupName: r.jehovah_groups?.name ?? null,
      confirmedAt: r.confirmed_at,
      confirmedBy: r.confirmed_by,
      createdAt: r.created_at,
      submissions: [...r.payment_submissions]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((s) => ({
          id: s.id,
          status: s.status,
          receiptPath: s.receipt_path,
          reference: s.transaction_reference,
          senderName: s.sender_name,
          amountReceivedNaira: s.amount_received_kobo == null ? null : s.amount_received_kobo / 100,
          reviewedBy: s.reviewed_by,
          reviewedAt: s.reviewed_at,
          reviewNote: s.review_note,
          createdAt: s.created_at,
        })),
      ticket: ticket
        ? { code: ticket.ticket_code, emailStatus: ticket.email_status, checkedInAt: ticket.checked_in_at }
        : null,
    };
  });
}

export function computeStats(regs: AdminRegistration[]) {
  const general = regs.filter((r) => r.category === "general");
  const vip = regs.filter((r) => r.category === "vip");
  const confirmed = regs.filter((r) => r.status === "confirmed");
  const confirmedGeneral = confirmed.filter((r) => r.category === "general");
  const revenue = confirmed.reduce(
    (sum, r) => sum + (r.submissions.find((s) => s.status === "confirmed")?.amountReceivedNaira ?? r.amountDueNaira),
    0,
  );
  return {
    generalRegistrations: general.filter((r) => r.status !== "cancelled").length,
    vipRegistrations: vip.filter((r) => r.status !== "cancelled").length,
    vipTablesConfirmed: vip.filter((r) => r.status === "confirmed").reduce((s, r) => s + r.tableCount, 0),
    confirmed: confirmed.length,
    pending: regs.filter((r) => r.status === "pending_verification").length,
    awaiting: regs.filter((r) => r.status === "awaiting_payment").length,
    rejected: regs.filter((r) => r.status === "rejected").length,
    revenue,
    confirmedAdults: confirmedGeneral.length,
    confirmedChildren: confirmedGeneral.reduce((s, r) => s + r.childCount, 0),
    expectedAttendance: confirmedGeneral.length + confirmedGeneral.reduce((s, r) => s + r.childCount, 0),
  };
}

export const GROUP_NAMES = [
  "Jehovah Jireh",
  "Jehovah Rapha",
  "Jehovah Nissi",
  "Jehovah Shalom",
  "Jehovah Shammah",
  "Jehovah Tsidkenu",
];

export function statusLabel(s: Status): string {
  return {
    awaiting_payment: "Awaiting payment",
    pending_verification: "Pending verification",
    confirmed: "Confirmed",
    rejected: "Rejected",
    cancelled: "Cancelled",
  }[s];
}
