"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { getReceiptUploadUrl, submitPaymentProof } from "@/app/actions";
import { RECEIPT_MAX_BYTES, RECEIPT_TYPES } from "@/lib/validation";

function browserStorage() {
  // Public URL + public key only. Uploads go through a one-time signed link from our server.
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  let url = raw;
  try {
    url = new URL(raw).origin;
  } catch {}
  return createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  }).storage;
}

function guessType(file: File): string {
  if (file.type) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith(".heic")) return "image/heic";
  if (name.endsWith(".heif")) return "image/heif";
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".png")) return "image/png";
  return "image/jpeg";
}

export function ProofForm({ token }: { token: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploaded, setUploaded] = useState<{ file: File; path: string } | null>(null);
  const [step, setStep] = useState<"idle" | "uploading" | "saving">("idle");
  const [message, setMessage] = useState<string | null>(null);

  function pickFile(f: File | null) {
    setMessage(null);
    if (!f) return setFile(null);
    if (!(RECEIPT_TYPES as readonly string[]).includes(guessType(f))) {
      setMessage("Please choose a screenshot or photo (JPG or PNG) or a PDF.");
      return setFile(null);
    }
    if (f.size > RECEIPT_MAX_BYTES) {
      setMessage("That file is larger than 5 MB. Please use a screenshot instead.");
      return setFile(null);
    }
    setFile(f);
  }

  async function onSubmit() {
    if (step !== "idle") return;
    if (!file) {
      setMessage("Please choose your payment screenshot first.");
      return;
    }
    setMessage(null);
    try {
      // 1. Upload the screenshot (skip if this same file already uploaded on a previous try).
      let path = uploaded?.file === file ? uploaded.path : null;
      if (!path) {
        setStep("uploading");
        const type = guessType(file);
        const link = await getReceiptUploadUrl(token, type, file.size);
        if (!link.ok) throw new Error(link.message);
        const { error } = await browserStorage()
          .from("receipts")
          .uploadToSignedUrl(link.data.path, link.data.uploadToken, file, { contentType: type });
        if (error) throw new Error("Your screenshot didn't upload. Please check your connection and try again.");
        path = link.data.path;
        setUploaded({ file, path });
      }
      // 2. Record it. This never confirms payment — an organiser does that.
      setStep("saving");
      const result = await submitPaymentProof({ token, receiptPath: path });
      if (!result.ok) throw new Error(result.message);
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStep("idle");
    }
  }

  return (
    <div className="rounded-[26px] bg-white p-[22px]">
      <h2 className="text-xl font-black">Paid? Upload your screenshot</h2>
      <label
        htmlFor="shot"
        className={`mt-3.5 flex cursor-pointer flex-col items-center gap-1.5 rounded-[20px] border-2 border-dashed px-4 py-7 text-center transition ${
          file ? "border-opay bg-opay/10" : "border-navy-900/25 bg-sand-100 hover:border-sea-500"
        }`}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#12a9bd"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-5-5L5 21" />
        </svg>
        <span className="max-w-full truncate text-base font-extrabold">{file ? file.name : "Tap to choose screenshot"}</span>
        <span className="text-[13px] text-navy-900/60">{file ? "Tap to change" : "From your bank app, after paying"}</span>
      </label>
      <input
        id="shot"
        type="file"
        accept="image/*,application/pdf"
        className="sr-only"
        onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
      />

      {message && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700" role="alert">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={step !== "idle"}
        className={`mt-4 w-full rounded-full bg-gold-400 p-4 text-[17px] font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00] transition disabled:opacity-60 ${
          file ? "" : "opacity-50"
        }`}
      >
        {step === "uploading" ? "Uploading…" : step === "saving" ? "Saving…" : "Submit"}
      </button>
      <p className="mt-3.5 text-center text-[13px] leading-normal text-navy-900/65">
        Once we confirm the money has arrived, your ticket appears on this page and is emailed to you.
      </p>
    </div>
  );
}
