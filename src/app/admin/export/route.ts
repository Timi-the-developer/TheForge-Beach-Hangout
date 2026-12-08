import { organiserOrNull } from "@/lib/admin-session";
import { getAllRegistrations, statusLabel } from "@/lib/admin-data";
import { applyFilters } from "@/lib/admin-filter";

function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  // Stop spreadsheet formula injection from user-typed text.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: Request) {
  const me = await organiserOrNull("admin");
  if (!me) return new Response("Not allowed", { status: 403 });
  const url = new URL(request.url);
  const filters = {
    q: url.searchParams.get("q") ?? undefined,
    cat: url.searchParams.get("cat") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    group: url.searchParams.get("group") ?? undefined,
  };
  const rows = applyFilters(await getAllRegistrations(), filters);
  const header = [
    "Code", "Category", "Full name", "Email", "Phone", "Status", "Group", "Children", "Children names",
    "VIP tables", "VIP details", "Amount due (NGN)", "Amount received (NGN)", "Registered at", "Confirmed at",
    "Checked in at", "Notes",
  ];
  const lines = rows.map((r) => {
    const confirmed = r.submissions.find((s) => s.status === "confirmed");
    return [
      r.code, r.category === "vip" ? "VIP" : "General", r.fullName, r.email, r.phone, statusLabel(r.status),
      r.groupName ?? "", r.childCount, r.children.join("; "), r.tableCount, r.vipDetails ?? "", r.amountDueNaira,
      confirmed?.amountReceivedNaira ?? "", r.createdAt, r.confirmedAt ?? "", r.ticket?.checkedInAt ?? "",
      r.additionalInfo ?? "",
    ].map(csvCell).join(",");
  });
  const body = "﻿" + [header.join(","), ...lines].join("\r\n");
  const name = filters.group && filters.group !== "all" ? filters.group.replace(/\s+/g, "-") : "registrations";
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="forge-${name.toLowerCase()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
