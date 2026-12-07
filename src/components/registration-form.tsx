"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createRegistration } from "@/app/actions";
import { PRICES, generalTotal, vipTotal, naira } from "@/lib/event";
import { saveRegistration } from "@/lib/saved-registrations";

type Category = "general" | "vip";

export function RegistrationForm({ category }: { category: Category }) {
  const router = useRouter();
  const keyRef = useRef<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childCount, setChildCount] = useState(0);
  const [children, setChildren] = useState<string[]>([]);
  const [tableCount, setTableCount] = useState(1);
  const [potluck, setPotluck] = useState("");
  const [vipDetails, setVipDetails] = useState("");
  const [additional, setAdditional] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const total = category === "general" ? generalTotal(childCount) : vipTotal(tableCount);

  function changeChildCount(n: number) {
    const next = Math.max(0, Math.min(PRICES.maxChildren, n));
    setChildCount(next);
    setChildren((prev) => Array.from({ length: next }, (_, i) => prev[i] ?? ""));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    if (honeypot) return; // bots fill hidden fields
    setPending(true);
    setMessage(null);
    setErrors({});
    // One key per form: a double tap or retry can never create two registrations.
    keyRef.current ??= crypto.randomUUID();

    const common = {
      idempotencyKey: keyRef.current,
      fullName,
      email,
      phone,
      additionalInfo: additional,
      consent: consent as true,
    };
    try {
      const result = await createRegistration(
        category === "general"
          ? { ...common, category, childCount, children, potluckContribution: potluck }
          : { ...common, category, tableCount, vipDetails },
      );
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setMessage(result.message);
        setPending(false);
        requestAnimationFrame(() =>
          document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
        return;
      }
      saveRegistration({ token: result.data.token, code: result.data.code, name: fullName.trim(), category });
      router.push(`/r/${result.data.token}${result.data.existing ? "?existing=1" : ""}`);
    } catch {
      setMessage("We couldn't reach the server. Please check your internet connection and try again.");
      setPending(false);
    }
  }

  const err = (key: string) =>
    errors[key] ? (
      <p className="mt-1 text-sm font-semibold text-red-600" data-error="true">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {/* Honeypot (hidden from people) */}
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <fieldset className="card space-y-5">
        <legend className="sr-only">Your details</legend>
        <h2 className="text-lg font-black">{category === "vip" ? "Representative's details" : "Your details"}</h2>
        <div>
          <label htmlFor="fullName" className="label">
            {category === "vip" ? "Full name of VIP guest / table representative" : "Full name"}
          </label>
          <input
            id="fullName"
            className="field"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Chidinma Okafor"
            required
          />
          {err("fullName")}
        </div>
        <div>
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <p className="mt-1 text-xs text-navy-900/60">Your ticket will be sent here.</p>
          {err("email")}
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Phone number (WhatsApp preferred)
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08031234567"
            required
          />
          {err("phone")}
        </div>
      </fieldset>

      {category === "general" ? (
        <fieldset className="card space-y-5">
          <legend className="sr-only">Attendance</legend>
          <h2 className="text-lg font-black">Attendance</h2>
          <div>
            <span className="label">Accompanying children ({naira(PRICES.childNaira)} each)</span>
            <Stepper
              value={childCount}
              min={0}
              max={PRICES.maxChildren}
              onChange={changeChildCount}
              label="children"
            />
            {err("childCount")}
          </div>
          {childCount > 0 && (
            <div className="space-y-3">
              {children.map((c, i) => (
                <div key={i}>
                  <label htmlFor={`child-${i}`} className="label">
                    Child {i + 1} — full name
                  </label>
                  <input
                    id={`child-${i}`}
                    className="field"
                    value={c}
                    onChange={(e) =>
                      setChildren((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))
                    }
                    required
                  />
                  {err(`children.${i}`)}
                </div>
              ))}
              {err("children")}
            </div>
          )}
          <div>
            <label htmlFor="potluck" className="label">
              Potluck contribution <span className="font-medium text-navy-900/50">(optional)</span>
            </label>
            <input
              id="potluck"
              className="field"
              value={potluck}
              onChange={(e) => setPotluck(e.target.value)}
              placeholder="e.g. Small chops, a pack of drinks, jollof rice"
            />
            {err("potluckContribution")}
          </div>
        </fieldset>
      ) : (
        <fieldset className="card space-y-5">
          <legend className="sr-only">Table</legend>
          <h2 className="text-lg font-black">Table reservation</h2>
          <div>
            <span className="label">Number of tables ({naira(PRICES.vipTableNaira)} each)</span>
            <Stepper value={tableCount} min={1} max={PRICES.maxVipTables} onChange={setTableCount} label="tables" />
            {err("tableCount")}
          </div>
          <div>
            <label htmlFor="vipDetails" className="label">
              Table details <span className="font-medium text-navy-900/50">(optional)</span>
            </label>
            <textarea
              id="vipDetails"
              className="field min-h-24"
              value={vipDetails}
              onChange={(e) => setVipDetails(e.target.value)}
              placeholder="Names of guests at your table, or anything we should know about your table"
            />
            {err("vipDetails")}
          </div>
        </fieldset>
      )}

      <fieldset className="card space-y-5">
        <legend className="sr-only">Anything else</legend>
        <div>
          <label htmlFor="additional" className="label">
            Anything else we should know? <span className="font-medium text-navy-900/50">(optional)</span>
          </label>
          <textarea
            id="additional"
            className="field min-h-20"
            value={additional}
            onChange={(e) => setAdditional(e.target.value)}
            placeholder="Dietary needs, accessibility, questions…"
          />
          {err("additionalInfo")}
        </div>

        <label className="flex items-start gap-3 rounded-2xl bg-sand-100 p-4">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-navy-900"
          />
          <span className="text-sm text-navy-900/80">
            I confirm the information above is accurate. I understand my place is confirmed only after the organisers
            verify my transfer, and that fees are non-refundable but can be transferred to another person on request.
          </span>
        </label>
        {err("consent")}
      </fieldset>

      {/* Sticky total + submit */}
      <div className="sticky bottom-0 -mx-4 border-t border-navy-900/10 bg-sand-100/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:rounded-3xl sm:border-0 sm:bg-navy-900 sm:p-6">
        {message && (
          <p className="mb-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700" role="alert">
            {message}
          </p>
        )}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-navy-900/60 sm:text-gold-400">Total to pay</p>
            <p className="text-3xl font-black sm:text-white" aria-live="polite">
              {naira(total)}
            </p>
            <p className="text-xs text-navy-900/60 sm:text-white/60">
              {category === "general"
                ? `1 adult/youth${childCount ? ` + ${childCount} child${childCount > 1 ? "ren" : ""}` : ""}`
                : `${tableCount} VIP table${tableCount > 1 ? "s" : ""}`}
            </p>
          </div>
          <button type="submit" className="btn-gold" disabled={pending}>
            {pending ? "Saving…" : "Continue to payment"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-sand-100 p-1.5">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className="grid h-11 w-11 place-items-center rounded-full bg-white text-2xl font-black shadow disabled:opacity-40"
        aria-label={`Fewer ${label}`}
      >
        −
      </button>
      <span className="w-10 text-center text-2xl font-black" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className="grid h-11 w-11 place-items-center rounded-full bg-navy-900 text-2xl font-black text-white shadow disabled:opacity-40"
        aria-label={`More ${label}`}
      >
        +
      </button>
    </div>
  );
}
