import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/brand";
import { CopyButton } from "@/components/copy-button";
import { CopyCurrentUrl } from "@/components/copy-current-url";
import { ProofForm } from "@/components/proof-form";
import { RememberRegistration } from "@/components/remember-registration";
import { getRegistrationByToken, type PublicRegistration } from "@/lib/registrations";
import { EVENT, PAYMENT_ACCOUNT, naira } from "@/lib/event";

export const metadata: Metadata = {
  title: `Your registration — ${EVENT.name}`,
  robots: { index: false, follow: false },
};

export default function RegistrationStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ existing?: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-16 pt-8">
        <Suspense fallback={<LoadingCard />}>
          <StatusContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function StatusContent({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ existing?: string }>;
}) {
  const { token } = await params;
  const { existing } = await searchParams;
  const reg = await getRegistrationByToken(token);
  if (!reg) notFound();

  const canPay = reg.status === "awaiting_payment" || reg.status === "rejected";

  return (
    <div className="space-y-6">
      <RememberRegistration token={token} code={reg.code} name={reg.fullName} category={reg.category} />

      {existing && (
        <p className="rounded-2xl bg-gold-300/40 px-4 py-3 text-sm font-bold">
          You&apos;ve already registered with these details, so we&apos;ve brought you back to your registration.
        </p>
      )}

      <header>
        <p className="font-script text-2xl text-sea-500">
          {reg.category === "vip" ? "VIP Senior Men" : "General registration"}
        </p>
        <h1 className="text-3xl font-black">Hi {reg.fullName.split(" ")[0]} 👋</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-navy-900/60">Registration code</span>
          <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-lg font-black tracking-wider text-gold-400">
            {reg.code}
          </span>
          <CopyButton value={reg.code} label="Copy code" />
        </div>
      </header>

      <StatusBanner reg={reg} />

      {canPay && <PaymentInstructions reg={reg} />}
      {canPay && <ProofForm token={token} amountDue={reg.amountDueNaira} />}

      <Summary reg={reg} />

      <div className="card bg-sand-200/60">
        <p className="font-extrabold">📌 Save this page</p>
        <p className="mt-1 text-sm text-navy-900/75">
          This is your private registration page. Bookmark it or copy the link — your ticket will appear here once
          your payment is confirmed. Don&apos;t share it with others.
        </p>
        <CopyCurrentUrl />
      </div>
    </div>
  );
}

function StatusBanner({ reg }: { reg: PublicRegistration }) {
  switch (reg.status) {
    case "awaiting_payment":
      return (
        <Banner tone="gold" title="Step 2 of 3: Make your transfer">
          Transfer <b>{naira(reg.amountDueNaira)}</b> to the OPay account below, then upload your receipt.
        </Banner>
      );
    case "pending_verification":
      return (
        <Banner tone="sea" title="Payment received for checking ✓">
          Thank you! We&apos;re checking your transfer
          {reg.latestSubmission ? (
            <>
              {" "}
              (reference <b className="font-mono">{reg.latestSubmission.reference}</b>)
            </>
          ) : null}{" "}
          against our OPay account. We verify payments several times a day — your ticket will appear on this page
          and be emailed to <b>{reg.email}</b>.
        </Banner>
      );
    case "rejected":
      return (
        <Banner tone="red" title="We couldn't confirm your payment">
          {reg.statusNote ? <>Reason: {reg.statusNote}. </> : null}
          Please check your transfer and submit your payment details again below. If you believe this is a mistake,
          contact the organisers.
        </Banner>
      );
    case "confirmed":
      return (
        <Banner tone="green" title="You're confirmed! 🎉">
          Your payment has been verified.
          {reg.groupName ? (
            <>
              {" "}
              Your group is <b>{reg.groupName}</b>.
            </>
          ) : null}{" "}
          Your ticket will be available here shortly and sent to <b>{reg.email}</b>.
        </Banner>
      );
    case "cancelled":
      return (
        <Banner tone="red" title="Registration cancelled">
          This registration has been cancelled. Please contact the organisers if you have questions.
        </Banner>
      );
  }
}

function Banner({
  tone,
  title,
  children,
}: {
  tone: "gold" | "sea" | "red" | "green";
  title: string;
  children: React.ReactNode;
}) {
  const tones = {
    gold: "bg-gold-300/50 ring-gold-500",
    sea: "bg-sky-300/30 ring-sea-500",
    red: "bg-red-50 ring-red-400",
    green: "bg-opay/20 ring-opay",
  };
  return (
    <div className={`rounded-3xl p-5 ring-2 ${tones[tone]}`} role="status">
      <p className="text-lg font-black">{title}</p>
      <p className="mt-1 text-navy-900/85">{children}</p>
    </div>
  );
}

function PaymentInstructions({ reg }: { reg: PublicRegistration }) {
  return (
    <section className="overflow-hidden rounded-3xl bg-navy-900 text-white shadow-xl">
      <div className="flex items-center justify-between bg-navy-950 px-5 py-3">
        <p className="text-sm font-extrabold uppercase tracking-widest text-gold-400">Pay by bank transfer</p>
        <p className="text-lg font-black text-opay">● OPay</p>
      </div>
      <div className="space-y-4 p-5">
        <Row label="Amount to send">
          <span className="text-3xl font-black text-gold-400">{naira(reg.amountDueNaira)}</span>
          <CopyButton value={String(reg.amountDueNaira)} label="Copy" />
        </Row>
        <Row label="Bank">
          <span className="text-xl font-extrabold">{PAYMENT_ACCOUNT.bank}</span>
        </Row>
        <Row label="Account number">
          <span className="font-mono text-2xl font-black tracking-wider">{PAYMENT_ACCOUNT.accountNumber}</span>
          <CopyButton value={PAYMENT_ACCOUNT.accountNumber} label="Copy" />
        </Row>
        <Row label="Account name">
          <span className="text-lg font-extrabold">{PAYMENT_ACCOUNT.accountName}</span>
        </Row>
        <Row label="Narration / description">
          <span className="font-mono text-xl font-black text-gold-400">{reg.code}</span>
          <CopyButton value={reg.code} label="Copy" />
        </Row>
        <p className="rounded-2xl bg-white/10 p-3 text-sm text-white/85">
          Please send the <b>exact amount</b> and type your registration code <b>{reg.code}</b> in the transfer
          narration/description. This helps us find your payment quickly.
        </p>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-white/10 pb-3 last:border-0">
      <p className="text-xs font-bold uppercase tracking-widest text-white/50">{label}</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">{children}</div>
    </div>
  );
}

function Summary({ reg }: { reg: PublicRegistration }) {
  return (
    <section className="card">
      <h2 className="text-lg font-black">Registration summary</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="font-bold text-navy-900/60">Name</dt>
        <dd className="font-semibold">{reg.fullName}</dd>
        <dt className="font-bold text-navy-900/60">Email</dt>
        <dd className="break-all font-semibold">{reg.email}</dd>
        {reg.category === "general" ? (
          <>
            <dt className="font-bold text-navy-900/60">Children</dt>
            <dd className="font-semibold">{reg.childCount === 0 ? "None" : reg.children.join(", ")}</dd>
          </>
        ) : (
          <>
            <dt className="font-bold text-navy-900/60">VIP tables</dt>
            <dd className="font-semibold">{reg.tableCount}</dd>
          </>
        )}
        <dt className="font-bold text-navy-900/60">Amount</dt>
        <dd className="font-semibold">{naira(reg.amountDueNaira)}</dd>
        <dt className="font-bold text-navy-900/60">Event</dt>
        <dd className="font-semibold">
          {EVENT.dateLabel}, 2:00 PM · {EVENT.venue}{" "}
          <a href={EVENT.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sea-500 underline">
            Map
          </a>
        </dd>
      </dl>
    </section>
  );
}

function LoadingCard() {
  return (
    <div className="card animate-pulse space-y-3">
      <div className="h-6 w-1/2 rounded bg-navy-900/10" />
      <div className="h-4 w-3/4 rounded bg-navy-900/10" />
      <div className="h-32 rounded bg-navy-900/10" />
    </div>
  );
}
