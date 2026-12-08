"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createRegistration } from "@/app/actions";
import { PRICES, generalTotal, vipTotal, naira } from "@/lib/event";
import { saveRegistration } from "@/lib/saved-registrations";

type Category = "general" | "vip";

const fieldClass =
  "w-full rounded-[14px] border-2 border-navy-900/15 bg-white px-3.5 py-[13px] text-base text-navy-900 outline-none placeholder:text-navy-900/40 focus:border-sea-500 focus:ring-4 focus:ring-sea-400/25";

export function RegistrationForm({ initialCategory }: { initialCategory: Category }) {
  const router = useRouter();
  const keyRef = useRef<string | null>(null);
  const [category, setCategory] = useState<Category>(initialCategory);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [childCount, setChildCount] = useState(0);
  const [children, setChildren] = useState<string[]>([]);
  const [tableCount, setTableCount] = useState(1);
  const [vipDetails, setVipDetails] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const isGeneral = category === "general";
  const total = isGeneral ? generalTotal(childCount) : vipTotal(tableCount);

  function switchTo(next: Category) {
    if (next === category) return;
    setCategory(next);
    setErrors({});
    setMessage(null);
    keyRef.current = null; // a different registration from here on
    window.history.replaceState(null, "", `/register/${next}`);
  }

  function changeChildCount(n: number) {
    const next = Math.max(0, Math.min(PRICES.maxChildren, n));
    setChildCount(next);
    setChildren((prev) => Array.from({ length: next }, (_, i) => prev[i] ?? ""));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending || honeypot) return;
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
      consent: consent as true,
    };
    try {
      const result = await createRegistration(
        isGeneral
          ? { ...common, category: "general", childCount, children }
          : { ...common, category: "vip", tableCount, vipDetails },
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
    <form onSubmit={onSubmit} noValidate>
      <div className="mx-auto max-w-[560px] px-4 pb-8 pt-5">
        {/* Honeypot (hidden from people) */}
        <div className="hidden" aria-hidden="true">
          <label>
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        <div className="flex rounded-full bg-white p-[5px] shadow-[0_6px_20px_-10px_rgba(11,23,54,0.35)]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isGeneral}
            onClick={() => switchTo("general")}
            className={`flex-1 rounded-full px-2 py-3 text-[15px] font-extrabold transition ${
              isGeneral ? "bg-navy-900 text-white" : "text-navy-900"
            }`}
          >
            General
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isGeneral}
            onClick={() => switchTo("vip")}
            className={`flex-1 rounded-full px-2 py-3 text-[15px] font-extrabold transition ${
              !isGeneral ? "bg-navy-900 text-gold-400" : "text-navy-900"
            }`}
          >
            VIP Senior Men
          </button>
        </div>

        <div className="mt-[18px] flex flex-col gap-4 rounded-3xl bg-white p-[22px]">
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-sm font-extrabold">
              {isGeneral ? "Full name" : "Name of VIP guest / table representative"}
            </label>
            <input
              id="fullName"
              className={fieldClass}
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Chidinma Okafor"
            />
            {err("fullName")}
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-extrabold">
              Email address
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              className={fieldClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <p className="mt-1 text-xs text-navy-900/60">Your ticket will be sent here.</p>
            {err("email")}
          </div>
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-extrabold">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={fieldClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08031234567"
            />
            {err("phone")}
          </div>

          {isGeneral ? (
            <div>
              <p className="mb-2 text-sm font-extrabold">
                Children coming with you{" "}
                <span className="font-semibold text-navy-900/55">({naira(PRICES.childNaira)} each)</span>
              </p>
              <Stepper value={childCount} min={0} max={PRICES.maxChildren} onChange={changeChildCount} label="children" />
              {err("childCount")}
              {children.map((c, i) => (
                <div key={i} className="mt-3">
                  <label htmlFor={`child-${i}`} className="mb-1 block text-[13px] font-bold">
                    Child {i + 1}
                  </label>
                  <input
                    id={`child-${i}`}
                    className={fieldClass}
                    placeholder="Child's full name"
                    value={c}
                    onChange={(e) => setChildren((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))}
                  />
                  {err(`children.${i}`)}
                </div>
              ))}
              {err("children")}
            </div>
          ) : (
            <>
              <div>
                <p className="mb-2 text-sm font-extrabold">
                  Number of tables{" "}
                  <span className="font-semibold text-navy-900/55">({naira(PRICES.vipTableNaira)} each)</span>
                </p>
                <Stepper value={tableCount} min={1} max={PRICES.maxVipTables} onChange={setTableCount} label="tables" />
                {err("tableCount")}
              </div>
              <div>
                <label htmlFor="vipDetails" className="mb-1.5 block text-sm font-extrabold">
                  Table details <span className="font-semibold text-navy-900/55">(optional)</span>
                </label>
                <textarea
                  id="vipDetails"
                  rows={3}
                  className={`${fieldClass} resize-y`}
                  value={vipDetails}
                  onChange={(e) => setVipDetails(e.target.value)}
                  placeholder="Names of guests at your table"
                />
                {err("vipDetails")}
              </div>
            </>
          )}

          <label className="flex items-start gap-3 rounded-2xl bg-sand-100 p-3.5 text-[13px] leading-normal text-navy-900/80">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-px h-5 w-5 shrink-0 accent-navy-900"
            />
            <span>My details are correct. My place is confirmed once the organisers verify my payment.</span>
          </label>
          {err("consent")}
        </div>
      </div>

      {/* Sticky total */}
      <div className="sticky bottom-0 z-20 bg-navy-900 px-4 py-3.5 text-white">
        {message && (
          <p className="mx-auto mb-3 max-w-[560px] rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700" role="alert">
            {message}
          </p>
        )}
        <div className="mx-auto flex max-w-[560px] items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-gold-400">TOTAL</p>
            <p className="text-[26px] font-black leading-tight" aria-live="polite">
              {naira(total)}
            </p>
            <p className="text-xs text-white/65">
              {isGeneral
                ? `1 adult/youth${childCount ? ` + ${childCount} ${childCount > 1 ? "children" : "child"}` : ""}`
                : `${tableCount} VIP table${tableCount > 1 ? "s" : ""}`}
            </p>
          </div>
          <button
            type="submit"
            disabled={pending}
            className="whitespace-nowrap rounded-full bg-gold-400 px-[22px] py-[15px] text-base font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00] disabled:opacity-60"
          >
            {pending ? "Saving…" : "Continue"}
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
    <div className="inline-flex items-center gap-2.5 rounded-full bg-sand-100 p-[5px]">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className="grid h-11 w-11 place-items-center rounded-full bg-white text-[22px] font-black disabled:opacity-40"
        aria-label={`Fewer ${label}`}
      >
        −
      </button>
      <span className="min-w-7 text-center text-[22px] font-black" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className="grid h-11 w-11 place-items-center rounded-full bg-navy-900 text-[22px] font-black text-white disabled:opacity-40"
        aria-label={`More ${label}`}
      >
        +
      </button>
    </div>
  );
}
