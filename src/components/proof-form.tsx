"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { getReceiptUploadUrl, submitPaymentProof } from "@/app/actions";
import { RECEIPT_MAX_BYTES, RECEIPT_TYPES } from "@/lib/validation";

function browserStorage() {
  // Public URL + public key only. Uploads go through a one-time signed link from our server.
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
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

export function ProofForm({ token, amountDue }: { token: string; amountDue: number }) {
  const router = useRouter();
  const [reference, setReference] = useState("");
  const [senderName, setSenderName] = useState("");
  const [amountPaid, setAmountPaid] = useState(String(amountDue));
  const [file, setFile] = useState<File | null>(null);
  const [uploadedPath, setUploadedPath] = useState<{ file: File; path: string } | null>(null);
  const [step, setStep] = useState<"idle" | "uploading" | "saving">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function pickFile(f: File | null) {
    setMessage(null);
    setErrors((e) => ({ ...e, receipt: "" }));
    if (!f) return setFile(null);
    const type = guessType(f);
    if (!(RECEIPT_TYPES as readonly string[]).includes(type)) {
      setErrors((e) => ({ ...e, receipt: "Please choose a screenshot/photo (JPG or PNG) or a PDF." }));
      return setFile(null);
    }
    if (f.size > RECEIPT_MAX_BYTES) {
      setErrors((e) => ({ ...e, receipt: "That file is larger than 5 MB. Please use a screenshot instead." }));
      return setFile(null);
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step !== "idle") return;
    setMessage(null);
    const localErrors: Record<string, string> = {};
    if (reference.trim().length < 3) localErrors.reference = "Please enter the transaction reference from your receipt";
    if (senderName.trim().length < 2) localErrors.senderName = "Please enter the name on the account you paid from";
    if (!(Number(amountPaid) > 0)) localErrors.amountPaid = "Please enter the amount you transferred";
    if (!file) localErrors.receipt = "Please upload your transfer receipt";
    setErrors(localErrors);
    if (Object.keys(localErrors).length > 0 || !file) return;

    try {
      // 1. Upload the receipt (skip if this same file was already uploaded on a previous try).
      let path = uploadedPath?.file === file ? uploadedPath.path : null;
      if (!path) {
        setStep("uploading");
        const type = guessType(file);
        const link = await getReceiptUploadUrl(token, type, file.size);
        if (!link.ok) throw new Error(link.message);
        const { error } = await browserStorage()
          .from("receipts")
          .uploadToSignedUrl(link.data.path, link.data.uploadToken, file, { contentType: type });
        if (error) throw new Error("Your receipt didn't upload. Please check your connection and try again.");
        path = link.data.path;
        setUploadedPath({ file, path });
      }

      // 2. Save the payment details.
      setStep("saving");
      const result = await submitPaymentProof({
        token,
        reference,
        senderName,
        amountPaid: Number(amountPaid),
        receiptPath: path,
      });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        throw new Error(result.message);
      }
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStep("idle");
    }
  }

  const err = (k: string) =>
    errors[k] ? <p className="mt-1 text-sm font-semibold text-red-600">{errors[k]}</p> : null;

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 ring-2 ring-gold-400">
      <div>
        <p className="text-sm font-extrabold uppercase tracking-widest text-sea-500">Step 3 of 3</p>
        <h2 className="text-xl font-black">Already paid? Submit your payment details</h2>
        <p className="mt-1 text-sm text-navy-900/70">
          After transferring, fill this in so we can match your payment. Your ticket is issued once we see the money in
          our OPay account.
        </p>
      </div>

      <div>
        <label htmlFor="reference" className="label">
          Transaction reference / session ID
        </label>
        <input
          id="reference"
          className="field font-mono"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="From your bank app's receipt"
          autoComplete="off"
        />
        {err("reference")}
      </div>

      <div>
        <label htmlFor="senderName" className="label">
          Name on the account you paid from
        </label>
        <input
          id="senderName"
          className="field"
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="As it appears on the transfer"
        />
        {err("senderName")}
      </div>

      <div>
        <label htmlFor="amountPaid" className="label">
          Amount transferred (₦)
        </label>
        <input
          id="amountPaid"
          className="field"
          inputMode="numeric"
          value={amountPaid}
          onChange={(e) => setAmountPaid(e.target.value.replace(/[^0-9]/g, ""))}
        />
        {err("amountPaid")}
      </div>

      <div>
        <span className="label">Transfer receipt</span>
        <label
          htmlFor="receipt"
          className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-6 text-center transition ${
            file ? "border-opay bg-opay/10" : "border-navy-900/25 bg-sand-100 hover:border-sea-500"
          }`}
        >
          <span className="text-3xl" aria-hidden="true">
            {file ? "✅" : "🧾"}
          </span>
          <span className="font-extrabold">{file ? file.name : "Tap to upload screenshot or PDF"}</span>
          <span className="text-xs text-navy-900/60">JPG, PNG or PDF · max 5 MB</span>
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        />
        {err("receipt")}
      </div>

      {message && (
        <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700" role="alert">
          {message}
        </p>
      )}

      <button type="submit" className="btn-gold w-full text-lg" disabled={step !== "idle"}>
        {step === "uploading" ? "Uploading receipt…" : step === "saving" ? "Saving…" : "Submit payment details"}
      </button>
      <p className="text-center text-xs text-navy-900/60">
        Submitting a receipt does not confirm your place — an organiser will verify the transfer.
      </p>
    </form>
  );
}
