import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand";
import { CopyButton } from "@/components/copy-button";
import { CopyCurrentUrl } from "@/components/copy-current-url";
import { ProofForm } from "@/components/proof-form";
import { RememberRegistration } from "@/components/remember-registration";
import { getRegistrationByToken, type PublicRegistration } from "@/lib/registrations";
import { EVENT, PAYMENT_ACCOUNT, naira } from "@/lib/event";
import { ticketQrSvg } from "@/lib/ticket-pdf";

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
    <main className="min-h-dvh bg-sand-100">
      <div className="mx-auto max-w-[560px] px-4 pb-10 pt-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm font-bold">
            ← Back
          </Link>
          <Logo />
        </div>
        <Suspense fallback={<LoadingCard />}>
          <StatusContent params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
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
    <>
      <RememberRegistration token={token} code={reg.code} name={reg.fullName} category={reg.category} />

      <h1 className="mt-4 text-[28px] font-black">Hi {reg.fullName.split(" ")[0]}</h1>
      <p className="mt-1 text-[15px] text-navy-900/70">
        Your registration code is <b className="font-mono text-navy-900">{reg.code}</b>
      </p>

      {existing && (
        <p className="mt-4 rounded-2xl bg-gold-300/40 px-4 py-3 text-sm font-bold">
          You&apos;ve already registered with these details, so we&apos;ve brought you back to your registration.
        </p>
      )}

      <StatusBanner reg={reg} />

      {reg.ticket && <TicketCard token={token} reg={reg} />}

      {canPay && (
        <>
          <section className="mt-5 overflow-hidden rounded-[26px] bg-navy-900 text-white">
            <div className="flex items-center justify-between bg-navy-950 px-5 py-3">
              <span className="text-xs font-extrabold tracking-[0.14em] text-gold-400">TRANSFER EXACTLY</span>
              <span className="text-[17px] font-black text-opay">OPay</span>
            </div>
            <div className="px-5 pb-5 pt-2">
              <div className="flex items-center justify-between gap-2.5 border-b border-white/10 py-3.5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.12em] text-white/55">AMOUNT</p>
                  <p className="mt-0.5 text-[32px] font-black text-gold-400">{naira(reg.amountDueNaira)}</p>
                </div>
                <CopyButton value={String(reg.amountDueNaira)} label="Copy" />
              </div>
              <div className="flex items-center justify-between gap-2.5 border-b border-white/10 py-3.5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.12em] text-white/55">ACCOUNT NUMBER</p>
                  <p className="mt-0.5 font-mono text-[26px] font-black tracking-[0.06em]">{PAYMENT_ACCOUNT.accountNumber}</p>
                </div>
                <CopyButton value={PAYMENT_ACCOUNT.accountNumber} label="Copy" />
              </div>
              <div className="pt-3.5">
                <p className="text-[11px] font-bold tracking-[0.12em] text-white/55">ACCOUNT NAME</p>
                <p className="mt-0.5 text-lg font-extrabold">{PAYMENT_ACCOUNT.accountName}</p>
              </div>
            </div>
          </section>
          <div className="mt-4">
            <ProofForm token={token} />
          </div>
        </>
      )}

      <section className="mt-4 rounded-[26px] bg-white px-[22px] py-5">
        <h2 className="text-[17px] font-black">Registration summary</h2>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
          <dt className="font-bold text-navy-900/55">Name</dt>
          <dd className="font-semibold">{reg.fullName}</dd>
          <dt className="font-bold text-navy-900/55">Email</dt>
          <dd className="font-semibold [overflow-wrap:anywhere]">{reg.email}</dd>
          {reg.category === "general" ? (
            <>
              <dt className="font-bold text-navy-900/55">Children</dt>
              <dd className="font-semibold">{reg.childCount === 0 ? "None" : reg.children.join(", ")}</dd>
            </>
          ) : (
            <>
              <dt className="font-bold text-navy-900/55">VIP tables</dt>
              <dd className="font-semibold">{reg.tableCount}</dd>
            </>
          )}
          <dt className="font-bold text-navy-900/55">Amount</dt>
          <dd className="font-semibold">{naira(reg.amountDueNaira)}</dd>
          <dt className="font-bold text-navy-900/55">Event</dt>
          <dd className="font-semibold">
            Sun 20 Dec, 2:00 PM · {EVENT.venue}{" "}
            <a href={EVENT.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sea-500 underline">
              Map
            </a>
          </dd>
        </dl>
      </section>

      <section className="mt-4 rounded-[26px] bg-sand-200 px-[22px] py-5">
        <p className="text-base font-black">Save this page</p>
        <p className="mt-1.5 text-sm leading-relaxed text-navy-900/75">
          This is your private registration page. Bookmark it or copy the link. Your ticket will appear here once your
          payment is confirmed. Don&apos;t share it with others.
        </p>
        <CopyCurrentUrl />
      </section>
    </>
  );
}

async function TicketCard({ token, reg }: { token: string; reg: PublicRegistration }) {
  const t = reg.ticket!;
  const svg = await ticketQrSvg(t.qrToken);
  const isVip = reg.category === "vip";
  return (
    <section className="mt-5 overflow-hidden rounded-[26px] bg-white shadow-[0_10px_30px_-14px_rgba(11,23,54,0.35)]">
      <div className="flex items-center justify-between bg-navy-900 px-5 py-3 text-white">
        <span className="text-xs font-extrabold tracking-[0.14em] text-gold-400">YOUR TICKET</span>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${isVip ? "border border-gold-400 text-gold-400" : "bg-gold-400 text-navy-900"}`}>
          {isVip ? "VIP · Senior Men" : "General"}
        </span>
      </div>
      <div className="px-5 pb-5 pt-4 text-center">
        <p className="text-xl font-black">{reg.fullName}</p>
        <p className="font-mono text-sm font-bold text-navy-900/70">Ticket ID: {t.code}</p>
        <div
          className="mx-auto mt-4 w-56 max-w-full [&>svg]:h-auto [&>svg]:w-full"
          role="img"
          aria-label="Ticket QR code"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <p className="mt-2 text-xs text-navy-900/60">Show this code at the entrance</p>
        <dl className="mx-auto mt-4 grid max-w-xs grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-left text-sm">
          {isVip ? (
            <>
              <dt className="text-navy-900/55">Tables</dt>
              <dd className="font-bold">{reg.tableCount}</dd>
            </>
          ) : (
            <>
              <dt className="text-navy-900/55">Group</dt>
              <dd className="font-bold">{reg.groupName}</dd>
              <dt className="text-navy-900/55">Children</dt>
              <dd className="font-bold">{reg.childCount}</dd>
            </>
          )}
          <dt className="text-navy-900/55">When</dt>
          <dd className="font-bold">Sun 20 Dec, 2:00 PM</dd>
        </dl>
        <a href={`/r/${token}/ticket`} className="btn-gold mt-5 w-full">
          Download ticket (PDF)
        </a>
      </div>
    </section>
  );
}

function StatusBanner({ reg }: { reg: PublicRegistration }) {
  switch (reg.status) {
    case "awaiting_payment":
      return null;
    case "pending_verification":
      return (
        <Banner tone="green" title="Screenshot received">
          We&apos;re checking your payment. Once it&apos;s confirmed, your ticket will appear on this page. We may
          also send you the link on WhatsApp.
        </Banner>
      );
    case "rejected":
      return (
        <Banner tone="red" title="We couldn't confirm your payment">
          {reg.statusNote ? <>Reason: {reg.statusNote}. </> : null}
          Please check your transfer and upload your screenshot again below. If you think this is a mistake, contact
          the organisers.
        </Banner>
      );
    case "confirmed":
      return (
        <Banner tone="green" title="You're confirmed!">
          Your payment has been verified.
          {reg.groupName ? (
            <>
              {" "}
              Your group is <b>{reg.groupName}</b>.
            </>
          ) : null}{" "}
          Your ticket is below. Download it, or screenshot the QR code, and show it at the entrance.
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

function Banner({ tone, title, children }: { tone: "green" | "red"; title: string; children: React.ReactNode }) {
  const tones = { green: "border-opay bg-white", red: "border-red-400 bg-red-50" };
  return (
    <div className={`mt-5 rounded-[26px] border-2 px-[22px] py-6 text-center ${tones[tone]}`} role="status">
      {tone === "green" && (
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-opay/20">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0e9f78" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17 19 7" />
          </svg>
        </div>
      )}
      <p className="mt-3.5 text-[22px] font-black">{title}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-navy-900/75">{children}</p>
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="mt-6 animate-pulse space-y-3 rounded-3xl bg-white p-6">
      <div className="h-6 w-1/2 rounded bg-navy-900/10" />
      <div className="h-4 w-3/4 rounded bg-navy-900/10" />
      <div className="h-32 rounded bg-navy-900/10" />
    </div>
  );
}
