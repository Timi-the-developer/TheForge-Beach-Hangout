"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmPayment, rejectPayment, receiptViewUrl } from "@/app/admin/actions";
import { naira } from "@/lib/event";

export function PaymentReviewCard(props: {
  submissionId: string;
  receiptPath: string | null;
  submittedAt: string;
  name: string;
  code: string;
  category: "general" | "vip";
  phone: string;
  amountDue: number;
  detail: string;
  previousRejections: number;
}) {
  const router = useRouter();
  const [shot, setShot] = useState<string | null>(null);
  const [shotError, setShotError] = useState<string | null>(null);
  const [amount, setAmount] = useState(String(props.amountDue));
  const [mode, setMode] = useState<"idle" | "rejecting">("idle");
  const [reason, setReason] = useState("No matching transfer found in OPay");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(null);

  const isPdf = props.receiptPath?.endsWith(".pdf");
  const isHeic = props.receiptPath?.endsWith(".heic") || props.receiptPath?.endsWith(".heif");

  async function loadShot() {
    if (!props.receiptPath) return;
    setShotError(null);
    const r = await receiptViewUrl(props.receiptPath);
    if (!r.ok || !r.url) return setShotError(r.ok ? "Couldn't open it." : r.message);
    if (isPdf || isHeic) window.open(r.url, "_blank", "noopener");
    else setShot(r.url);
  }

  async function doConfirm() {
    if (busy) return;
    const n = Number(amount.replace(/[^0-9]/g, ""));
    if (n < props.amountDue && !window.confirm(`You entered ${naira(n)}, which is less than ${naira(props.amountDue)}. The system will refuse this. Continue?`)) return;
    setBusy(true);
    const r = await confirmPayment(props.submissionId, n);
    setResult(r);
    setBusy(false);
    if (r.ok) setTimeout(() => router.refresh(), 1200);
  }

  async function doReject() {
    if (busy) return;
    setBusy(true);
    const r = await rejectPayment(props.submissionId, reason);
    setResult(r);
    setBusy(false);
    if (r.ok) setTimeout(() => router.refresh(), 1200);
  }

  const done = result?.ok;

  return (
    <article className={`rounded-3xl bg-white p-5 ring-2 ${done ? "ring-opay" : "ring-transparent"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-lg font-black">{props.name}</p>
          <p className="font-mono text-sm font-bold text-navy-900/70">{props.code}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-extrabold ${
            props.category === "vip" ? "bg-navy-900 text-gold-400" : "bg-sea-400/20 text-[#0b6f7c]"
          }`}
        >
          {props.category === "vip" ? "VIP" : "General"}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-navy-900/55">Amount due</dt>
        <dd className="text-lg font-black">{naira(props.amountDue)}</dd>
        <dt className="text-navy-900/55">For</dt>
        <dd className="font-semibold">{props.detail}</dd>
        <dt className="text-navy-900/55">Phone</dt>
        <dd className="font-semibold">
          <a href={`tel:${props.phone}`} className="underline">
            {props.phone}
          </a>
        </dd>
        <dt className="text-navy-900/55">Uploaded</dt>
        <dd className="font-semibold">{props.submittedAt}</dd>
      </dl>
      {props.previousRejections > 0 && (
        <p className="mt-2 rounded-lg bg-gold-300/40 px-3 py-1.5 text-xs font-bold">
          Re-submitted after {props.previousRejections} earlier rejection{props.previousRejections > 1 ? "s" : ""}.
        </p>
      )}

      <div className="mt-4">
        {shot ? (
          <a href={shot} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl bg-sand-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot} alt={`Payment screenshot from ${props.name}`} className="mx-auto max-h-[480px] w-auto" />
          </a>
        ) : props.receiptPath ? (
          <button
            type="button"
            onClick={loadShot}
            className="w-full rounded-2xl border-2 border-dashed border-navy-900/20 bg-sand-100 py-6 text-sm font-extrabold hover:border-sea-500"
          >
            {isPdf ? "Open PDF receipt" : isHeic ? "Download iPhone photo (HEIC)" : "View screenshot"}
          </button>
        ) : (
          <p className="rounded-2xl bg-sand-100 py-6 text-center text-sm text-navy-900/50">No screenshot</p>
        )}
        {shotError && <p className="mt-1 text-sm font-bold text-red-700">{shotError}</p>}
      </div>

      {result && (
        <p
          className={`mt-4 rounded-xl px-3 py-2 text-sm font-bold ${result.ok ? "bg-opay/15 text-emerald-800" : "bg-red-50 text-red-700"}`}
          role="status"
        >
          {result.message ?? (result.ok ? "Done." : "Something went wrong.")}
        </p>
      )}

      {!done && mode === "idle" && (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-navy-900/60">
              Amount you see in OPay (₦)
            </span>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              className="w-full rounded-xl border-2 border-navy-900/15 px-3.5 py-2.5 text-lg font-black outline-none focus:border-sea-500"
            />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={doConfirm} disabled={busy} className="btn-gold flex-1 py-3">
              {busy ? "Working…" : "Confirm payment"}
            </button>
            <button
              type="button"
              onClick={() => setMode("rejecting")}
              disabled={busy}
              className="rounded-full border-2 border-red-300 px-5 font-extrabold text-red-700 hover:bg-red-50"
            >
              Reject
            </button>
          </div>
        </div>
      )}

      {!done && mode === "rejecting" && (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-navy-900/60">
              Reason (the attendee sees this)
            </span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border-2 border-navy-900/15 px-3.5 py-2.5 outline-none focus:border-sea-500"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={doReject}
              disabled={busy}
              className="flex-1 rounded-full bg-red-600 py-3 font-extrabold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {busy ? "Working…" : "Reject payment"}
            </button>
            <button type="button" onClick={() => setMode("idle")} className="rounded-full px-5 font-bold text-navy-900/70">
              Cancel
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
