import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader, CrownIcon } from "@/components/brand";
import { RegistrationForm } from "@/components/registration-form";
import { EVENT, PRICES, naira } from "@/lib/event";

export const metadata: Metadata = { title: `VIP Senior Men — ${EVENT.name}` };

export default function VipRegistrationPage() {
  return (
    <>
      <SiteHeader />
      <div className="bg-navy-900 text-white">
        <div className="mx-auto max-w-2xl px-4 pb-10 pt-8">
          <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-gold-400">
            <CrownIcon className="h-4 w-4" /> VIP Invitation
          </p>
          <h1 className="mt-1 text-3xl font-black uppercase sm:text-4xl">Senior Men table</h1>
          <p className="mt-2 text-white/75">
            You are specially invited to {EVENT.name}. Reserve your table at{" "}
            <span className="font-extrabold text-gold-400">{naira(PRICES.vipTableNaira)} per table</span>.
          </p>
          <p className="mt-1 text-sm text-white/60">
            Not a VIP table?{" "}
            <Link href="/register/general" className="font-bold text-gold-400 underline">
              Use the general form
            </Link>
            .
          </p>
        </div>
      </div>
      <main className="mx-auto -mt-4 max-w-2xl px-4 pb-10">
        <RegistrationForm category="vip" />
      </main>
    </>
  );
}
