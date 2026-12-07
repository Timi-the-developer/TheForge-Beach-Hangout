"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/saved-registrations";

export function ResumeBanner() {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (saved.length === 0) return null;
  return (
    <div className="mb-6 rounded-2xl bg-white/90 p-4 text-left shadow-lg ring-2 ring-gold-400">
      <p className="text-sm font-extrabold">Your registrations on this phone</p>
      <ul className="mt-2 space-y-1.5">
        {saved.map((r) => (
          <li key={r.token}>
            <Link
              href={`/r/${r.token}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-sand-100 px-3 py-2 text-sm font-bold hover:bg-sand-200"
            >
              <span className="truncate">
                {r.name} · <span className="font-mono">{r.code}</span>
              </span>
              <span className="shrink-0 text-sea-500">Open →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
