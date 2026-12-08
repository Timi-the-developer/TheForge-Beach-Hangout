import Image from "next/image";
import Link from "next/link";
import { RegistrationForm } from "@/components/registration-form";

export function RegisterPage({ category }: { category: "general" | "vip" }) {
  return (
    <main className="min-h-dvh bg-sand-100">
      <section className="relative px-5 pb-7 pt-[18px] text-white">
        <Image src="/images/friends.webp" alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: "center 30%" }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,23,54,0.6),rgba(11,23,54,0.9))]" />
        <div className="relative mx-auto max-w-[560px]">
          <Link href="/" className="text-sm font-bold text-white">
            ← Back
          </Link>
          <p className="mt-5 font-script text-2xl text-gold-400">The Forge Beach Hangout</p>
          <h1 className="mt-0.5 text-[32px] font-black uppercase leading-[1.05]">Register</h1>
          <p className="mt-1.5 text-sm text-white/80">Sun 20 Dec · 2:00 PM · Debojo Beach</p>
        </div>
      </section>
      <RegistrationForm initialCategory={category} />
    </main>
  );
}
