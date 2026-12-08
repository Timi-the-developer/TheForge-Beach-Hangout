import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell, AdminLoading } from "@/components/admin/admin-shell";
import { PaymentReviewCard } from "@/components/admin/payment-review-card";
import { requireOrganiser } from "@/lib/admin-session";
import { computeStats, getAllRegistrations, getOrganiserNames, GROUP_NAMES } from "@/lib/admin-data";
import { naira } from "@/lib/event";
import { formatLagos } from "@/lib/format";

export const metadata: Metadata = { title: "Payments — Organiser dashboard", robots: { index: false, follow: false } };

export default function AdminHome() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <PaymentsDashboard />
    </Suspense>
  );
}

async function PaymentsDashboard() {
  const me = await requireOrganiser("admin");
  const [regs, names] = await Promise.all([getAllRegistrations(), getOrganiserNames()]);
  const stats = computeStats(regs);

  const queue = regs
    .filter((r) => r.status === "pending_verification")
    .sort((a, b) => (a.submissions[0]?.createdAt ?? "").localeCompare(b.submissions[0]?.createdAt ?? ""));

  const reviewed = regs
    .flatMap((r) => r.submissions.filter((s) => s.reviewedAt).map((s) => ({ reg: r, sub: s })))
    .sort((a, b) => (b.sub.reviewedAt ?? "").localeCompare(a.sub.reviewedAt ?? ""))
    .slice(0, 25);

  const groupCounts = GROUP_NAMES.map((name) => {
    const members = regs.filter((r) => r.status === "confirmed" && r.groupName === name);
    return { name, people: members.length, children: members.reduce((s, r) => s + r.childCount, 0) };
  });

  return (
    <AdminShell me={me} active="payments">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="To verify" value={stats.pending} highlight={stats.pending > 0} />
        <Stat label="Confirmed" value={stats.confirmed} />
        <Stat label="Revenue confirmed" value={naira(stats.revenue)} />
        <Stat label="Expected attendance" value={stats.expectedAttendance} sub={`${stats.confirmedAdults} adults/youth · ${stats.confirmedChildren} children`} />
        <Stat label="General registrations" value={stats.generalRegistrations} />
        <Stat label="VIP registrations" value={stats.vipRegistrations} sub={`${stats.vipTablesConfirmed} tables confirmed`} />
        <Stat label="Awaiting payment" value={stats.awaiting} />
        <Stat label="Rejected" value={stats.rejected} />
      </section>

      <section className="mt-8">
        <h1 className="text-2xl font-black">Payments to verify ({queue.length})</h1>
        <p className="mt-1 text-sm text-navy-900/65">
          Oldest first. Check your OPay app for a matching credit before confirming. A screenshot alone is not proof.
        </p>
        {queue.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-white p-6 text-center font-bold text-navy-900/60">
            Nothing to verify right now.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {queue.map((r) => {
              const sub = r.submissions.find((s) => s.status === "submitted") ?? r.submissions[0];
              return (
                <PaymentReviewCard
                  key={r.id}
                  submissionId={sub.id}
                  receiptPath={sub.receiptPath}
                  submittedAt={formatLagos(sub.createdAt)}
                  name={r.fullName}
                  code={r.code}
                  category={r.category}
                  phone={r.phone}
                  amountDue={r.amountDueNaira}
                  detail={
                    r.category === "general"
                      ? r.childCount
                        ? `1 adult/youth + ${r.childCount} ${r.childCount > 1 ? "children" : "child"}`
                        : "1 adult/youth"
                      : `${r.tableCount} VIP table${r.tableCount > 1 ? "s" : ""}`
                  }
                  previousRejections={r.submissions.filter((s) => s.status === "rejected").length}
                  statusToken={r.statusToken}
                />
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <h2 className="text-lg font-black">Recently reviewed</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-navy-900/5 text-xs uppercase tracking-wider text-navy-900/60">
                <tr>
                  <th className="px-4 py-3">Attendee</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">By</th>
                  <th className="px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody>
                {reviewed.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-navy-900/50">
                      No payments reviewed yet.
                    </td>
                  </tr>
                )}
                {reviewed.map(({ reg, sub }) => (
                  <tr key={sub.id} className="border-t border-navy-900/5">
                    <td className="px-4 py-3">
                      <p className="font-bold">{reg.fullName}</p>
                      <p className="font-mono text-xs text-navy-900/60">{reg.code}</p>
                    </td>
                    <td className="px-4 py-3">
                      {sub.status === "confirmed" ? (
                        <span className="font-bold text-emerald-700">
                          Confirmed {sub.amountReceivedNaira ? naira(sub.amountReceivedNaira) : ""}
                        </span>
                      ) : (
                        <span className="font-bold text-red-700">Rejected</span>
                      )}
                      {sub.reviewNote && sub.status === "rejected" && (
                        <p className="text-xs text-navy-900/60">{sub.reviewNote}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">{(sub.reviewedBy && names.get(sub.reviewedBy)) || "—"}</td>
                    <td className="px-4 py-3 text-navy-900/70">{sub.reviewedAt ? formatLagos(sub.reviewedAt) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-black">Groups (confirmed)</h2>
          <ul className="mt-3 space-y-2">
            {groupCounts.map((g) => (
              <li key={g.name} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm">
                <span className="font-bold">{g.name}</span>
                <span className="text-navy-900/70">
                  <b className="text-navy-900">{g.people}</b> people · {g.children} children
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AdminShell>
  );
}

function Stat({ label, value, sub, highlight }: { label: string; value: string | number; sub?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${highlight ? "bg-gold-400" : "bg-white"}`}>
      <p className="text-xs font-bold uppercase tracking-wider text-navy-900/60">{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-navy-900/60">{sub}</p>}
    </div>
  );
}
