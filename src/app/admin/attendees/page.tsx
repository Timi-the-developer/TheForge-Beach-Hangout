import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell, AdminLoading } from "@/components/admin/admin-shell";
import { requireOrganiser } from "@/lib/admin-session";
import { getAllRegistrations, GROUP_NAMES, statusLabel, type Status } from "@/lib/admin-data";
import { applyFilters, type Filters } from "@/lib/admin-filter";
import { naira } from "@/lib/event";
import { formatLagos } from "@/lib/format";
import { confirmedMessageUrl, rejectedMessageUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/admin/payment-review-card";

export const metadata: Metadata = { title: "Attendees — Organiser dashboard", robots: { index: false, follow: false } };

export default function AttendeesPage({ searchParams }: { searchParams: Promise<Filters> }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Attendees searchParams={searchParams} />
    </Suspense>
  );
}

const STATUS_STYLE: Record<Status, string> = {
  awaiting_payment: "bg-navy-900/10 text-navy-900",
  pending_verification: "bg-gold-300 text-navy-900",
  confirmed: "bg-opay/25 text-emerald-900",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-navy-900/10 text-navy-900/60",
};

async function Attendees({ searchParams }: { searchParams: Promise<Filters> }) {
  const me = await requireOrganiser("admin");
  const f = await searchParams;
  const all = await getAllRegistrations();
  const rows = applyFilters(all, f);
  const qs = new URLSearchParams(
    Object.entries(f).filter(([, v]) => typeof v === "string" && v) as [string, string][],
  ).toString();
  const select =
    "rounded-xl border-2 border-navy-900/15 bg-white px-3 py-2.5 text-sm font-bold outline-none focus:border-sea-500";

  return (
    <AdminShell me={me} active="attendees">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Attendees</h1>
          <p className="text-sm text-navy-900/65">
            Showing {rows.length} of {all.length} registrations
          </p>
        </div>
        <a href={`/admin/export${qs ? `?${qs}` : ""}`} className="btn-navy px-5 py-2.5 text-sm">
          Download CSV
        </a>
      </div>

      <form method="get" className="mt-4 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={f.q ?? ""}
          placeholder="Search name, code, phone, email"
          className="min-w-0 flex-[1_1_240px] rounded-xl border-2 border-navy-900/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sea-500"
        />
        <select name="cat" defaultValue={f.cat ?? "all"} className={select} aria-label="Category">
          <option value="all">All categories</option>
          <option value="general">General</option>
          <option value="vip">VIP</option>
        </select>
        <select name="status" defaultValue={f.status ?? "all"} className={select} aria-label="Status">
          <option value="all">All statuses</option>
          <option value="awaiting_payment">Awaiting payment</option>
          <option value="pending_verification">Pending verification</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select name="group" defaultValue={f.group ?? "all"} className={select} aria-label="Group">
          <option value="all">All groups</option>
          {GROUP_NAMES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-gold px-5 py-2.5 text-sm">
          Filter
        </button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-navy-900/5 text-xs uppercase tracking-wider text-navy-900/60">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Group</th>
              <th className="px-4 py-3">Children / tables</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Registered</th>
              <th className="px-4 py-3">Ticket</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-navy-900/50">
                  No registrations match.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-navy-900/5 align-top">
                <td className="px-4 py-3">
                  <p className="font-bold">{r.fullName}</p>
                  <p className="font-mono text-xs text-navy-900/60">{r.code}</p>
                </td>
                <td className="px-4 py-3">{r.category === "vip" ? "VIP" : "General"}</td>
                <td className="px-4 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${STATUS_STYLE[r.status]}`}>
                    {statusLabel(r.status)}
                  </span>
                  {r.statusNote && <p className="mt-1 text-xs text-navy-900/60">{r.statusNote}</p>}
                </td>
                <td className="px-4 py-3">{r.groupName ?? "—"}</td>
                <td className="px-4 py-3">
                  {r.category === "general" ? (
                    r.childCount ? (
                      <>
                        <b>{r.childCount}</b>
                        <p className="text-xs text-navy-900/60">{r.children.join(", ")}</p>
                      </>
                    ) : (
                      "0"
                    )
                  ) : (
                    <>
                      <b>{r.tableCount}</b> table{r.tableCount > 1 ? "s" : ""}
                      {r.vipDetails && <p className="text-xs text-navy-900/60">{r.vipDetails}</p>}
                    </>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p>{r.phone}</p>
                  <p className="break-all text-xs text-navy-900/60">{r.email}</p>
                </td>
                <td className="px-4 py-3 font-bold">{naira(r.amountDueNaira)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-navy-900/70">{formatLagos(r.createdAt)}</td>
                <td className="px-4 py-3">
                  {r.status === "confirmed" ? (
                    <div className="flex flex-col items-start gap-1.5">
                      <a
                        href={confirmedMessageUrl({
                          phone: r.phone,
                          fullName: r.fullName,
                          code: r.code,
                          statusToken: r.statusToken,
                          groupName: r.groupName,
                          category: r.category,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-extrabold text-navy-900"
                      >
                        <WhatsAppIcon /> Send ticket
                      </a>
                      <a href={`/r/${r.statusToken}`} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-sea-500 underline">
                        View ticket
                      </a>
                    </div>
                  ) : r.status === "rejected" ? (
                    <a
                      href={rejectedMessageUrl({ phone: r.phone, fullName: r.fullName, statusToken: r.statusToken, reason: r.statusNote })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy-900/5 px-3 py-1.5 text-xs font-extrabold"
                    >
                      <WhatsAppIcon /> Message
                    </a>
                  ) : (
                    <span className="text-xs text-navy-900/40">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
