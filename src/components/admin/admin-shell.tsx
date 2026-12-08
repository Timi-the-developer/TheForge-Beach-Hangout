import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import type { Organiser } from "@/lib/admin-session";

const LINKS = [
  { href: "/admin", label: "Payments", key: "payments", adminOnly: true },
  { href: "/admin/attendees", label: "Attendees", key: "attendees", adminOnly: true },
  { href: "/admin/organisers", label: "Organisers", key: "organisers", adminOnly: true },
  { href: "/admin/checkin", label: "Check-in", key: "checkin", adminOnly: false },
];

export function AdminShell({
  me,
  active,
  children,
}: {
  me: Organiser;
  active: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-sand-100">
      <header className="sticky top-0 z-30 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/images/logo-mark-white.png" alt="The Forge" width={44} height={36} className="h-8 w-auto" />
            <span className="text-sm font-extrabold tracking-wide">Organiser dashboard</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-white/70 sm:inline">
              {me.fullName} · {me.role === "admin" ? "Admin" : "Check-in"}
            </span>
            <form action={signOut}>
              <button type="submit" className="rounded-full bg-white/10 px-3.5 py-2 font-bold hover:bg-white/20">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2 text-sm font-bold">
          {LINKS.filter((l) => me.role === "admin" || !l.adminOnly).map((l) => (
            <Link
              key={l.key}
              href={l.href}
              className={`whitespace-nowrap rounded-full px-4 py-2 ${
                active === l.key ? "bg-gold-400 text-navy-900" : "text-white/80 hover:bg-white/10"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}

export function AdminLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-sand-100">
      <p className="text-sm font-bold text-navy-900/50">Loading…</p>
    </div>
  );
}
