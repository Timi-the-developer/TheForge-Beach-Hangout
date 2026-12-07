import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/brand";
import { RegistrationForm } from "@/components/registration-form";
import { EVENT, PRICES, naira } from "@/lib/event";

export const metadata: Metadata = { title: `Register — ${EVENT.name}` };

export default function GeneralRegistrationPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-10 pt-8">
        <p className="font-script text-2xl text-sea-500">General registration</p>
        <h1 className="text-3xl font-black uppercase sm:text-4xl">Join the hangout</h1>
        <p className="mt-2 text-navy-900/75">
          {naira(PRICES.generalNaira)} per adult/youth, plus {naira(PRICES.childNaira)} for each accompanying child.
          Each adult or youth registers separately.
        </p>
        <p className="mt-1 text-sm text-navy-900/60">
          Senior men reserving a table?{" "}
          <Link href="/register/vip" className="font-bold text-sea-500 underline">
            Use the VIP form
          </Link>
          .
        </p>
        <div className="mt-8">
          <RegistrationForm category="general" />
        </div>
      </main>
    </>
  );
}
