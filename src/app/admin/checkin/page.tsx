import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell, AdminLoading } from "@/components/admin/admin-shell";
import { requireOrganiser } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Check-in — Organiser dashboard", robots: { index: false, follow: false } };

export default function CheckinPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Checkin />
    </Suspense>
  );
}

async function Checkin() {
  const me = await requireOrganiser();
  return (
    <AdminShell me={me} active="checkin">
      <div className="rounded-3xl bg-white p-8 text-center">
        <h1 className="text-2xl font-black">Ticket check-in</h1>
        <p className="mx-auto mt-2 max-w-md text-navy-900/70">
          The QR scanner and ticket lookup will be ready here before the event. You&apos;ll use your phone&apos;s
          camera to scan tickets at the gate.
        </p>
      </div>
    </AdminShell>
  );
}
