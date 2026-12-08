import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell, AdminLoading } from "@/components/admin/admin-shell";
import { AddOrganiserForm, OrganiserRowActions } from "@/components/admin/organiser-forms";
import { requireOrganiser } from "@/lib/admin-session";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const metadata: Metadata = { title: "Organisers — Organiser dashboard", robots: { index: false, follow: false } };

export default function OrganisersPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Organisers />
    </Suspense>
  );
}

type Row = { id: string; email: string; full_name: string; role: "admin" | "checkin"; active: boolean };

async function Organisers() {
  const me = await requireOrganiser("admin");
  const { data } = await supabaseAdmin()
    .from("admin_users")
    .select("id, email, full_name, role, active")
    .order("created_at", { ascending: true })
    .returns<Row[]>();
  const people = data ?? [];

  return (
    <AdminShell me={me} active="organisers">
      <h1 className="text-2xl font-black">Organisers</h1>
      <p className="mt-1 text-sm text-navy-900/65">
        <b>Admins</b> can verify payments, see attendee details, export lists and manage organisers.{" "}
        <b>Check-in</b> volunteers can only scan tickets at the gate.
      </p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 self-start overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-navy-900/5 text-xs uppercase tracking-wider text-navy-900/60">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.id} className="border-t border-navy-900/5">
                  <td className="px-4 py-3">
                    <p className="font-bold">
                      {p.full_name} {p.id === me.id && <span className="text-xs text-navy-900/50">(you)</span>}
                    </p>
                    <p className="break-all text-xs text-navy-900/60">{p.email}</p>
                  </td>
                  <td className="px-4 py-3">{p.role === "admin" ? "Admin" : "Check-in"}</td>
                  <td className="px-4 py-3">
                    {p.active ? (
                      <span className="font-bold text-emerald-700">Active</span>
                    ) : (
                      <span className="font-bold text-red-700">Switched off</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.id !== me.id && <OrganiserRowActions id={p.id} role={p.role} active={p.active} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <AddOrganiserForm />
      </div>
    </AdminShell>
  );
}
