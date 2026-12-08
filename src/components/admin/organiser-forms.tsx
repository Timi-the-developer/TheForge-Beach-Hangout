"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { addOrganiser, updateOrganiser } from "@/app/admin/actions";

const field =
  "w-full rounded-xl border-2 border-navy-900/15 bg-white px-3.5 py-2.5 text-base outline-none focus:border-sea-500";

export function AddOrganiserForm() {
  const [state, action, pending] = useActionState(addOrganiser, null);
  return (
    <form action={action} className="space-y-3 self-start rounded-2xl bg-white p-5" key={state?.ok ? state.message : "form"}>
      <h2 className="text-lg font-black">Add an organiser</h2>
      <div>
        <label htmlFor="o-name" className="mb-1 block text-sm font-extrabold">Full name</label>
        <input id="o-name" name="fullName" required className={field} />
      </div>
      <div>
        <label htmlFor="o-email" className="mb-1 block text-sm font-extrabold">Email</label>
        <input id="o-email" name="email" type="email" required className={field} />
      </div>
      <div>
        <label htmlFor="o-role" className="mb-1 block text-sm font-extrabold">Role</label>
        <select id="o-role" name="role" defaultValue="checkin" className={field}>
          <option value="checkin">Check-in (scan tickets only)</option>
          <option value="admin">Admin (full access)</option>
        </select>
      </div>
      <div>
        <label htmlFor="o-pass" className="mb-1 block text-sm font-extrabold">Temporary password</label>
        <input id="o-pass" name="password" type="text" minLength={8} required autoComplete="off" className={field} />
        <p className="mt-1 text-xs text-navy-900/60">At least 8 characters. Share it with them privately, not in a group chat.</p>
      </div>
      {state && (
        <p className={`rounded-xl px-3 py-2 text-sm font-bold ${state.ok ? "bg-opay/15 text-emerald-800" : "bg-red-50 text-red-700"}`}>
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "Adding…" : "Add organiser"}
      </button>
    </form>
  );
}

export function OrganiserRowActions({ id, role, active }: { id: string; role: "admin" | "checkin"; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(change: { active?: boolean; role?: "admin" | "checkin" }, question: string) {
    if (busy || !window.confirm(question)) return;
    setBusy(true);
    setError(null);
    const r = await updateOrganiser(id, change);
    setBusy(false);
    if (!r.ok) setError(r.message);
    else router.refresh();
  }

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          run({ role: role === "admin" ? "checkin" : "admin" }, role === "admin" ? "Change to Check-in only?" : "Give this person full Admin access?")
        }
        className="rounded-full bg-navy-900/5 px-3 py-1.5 text-xs font-bold hover:bg-navy-900/10"
      >
        {role === "admin" ? "Make Check-in" : "Make Admin"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => run({ active: !active }, active ? "Switch off this person's access?" : "Turn this person's access back on?")}
        className={`rounded-full px-3 py-1.5 text-xs font-bold ${active ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-opay/20 text-emerald-800"}`}
      >
        {active ? "Switch off" : "Switch on"}
      </button>
      {error && <p className="w-full text-right text-xs font-bold text-red-700">{error}</p>}
    </div>
  );
}
