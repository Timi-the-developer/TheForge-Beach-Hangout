import Image from "next/image";
import Link from "next/link";
import { SiteHeader, SiteFooter, Palm, Wave, CrownIcon } from "@/components/brand";
import { ResumeBanner } from "@/components/resume-banner";
import { EVENT, PRICES, GROUPS, naira } from "@/lib/event";

const FAQS = [
  {
    q: "How do I pay?",
    a: "After you register, you'll see our OPay account details and your exact amount. Transfer from any bank app, then upload your receipt and transaction reference on the same page.",
  },
  {
    q: "When do I get my ticket?",
    a: "Once an organiser has confirmed your transfer in our OPay account. We check payments several times a day. Your ticket appears on your registration page and is also sent to your email.",
  },
  {
    q: "Why do I need to put my registration code in the transfer narration?",
    a: "It lets us match your transfer to your registration quickly, so your ticket comes faster.",
  },
  {
    q: "Can I bring my children?",
    a: `Yes. Each accompanying child is ${naira(PRICES.childNaira)}. Add them on the same form as you — they'll be listed on your ticket and stay with you in your group.`,
  },
  {
    q: "What does potluck mean?",
    a: "Everyone is welcome to bring a little food, drink or snacks to share. It's optional — tell us what you plan to bring on the form.",
  },
  {
    q: "How do the six groups work?",
    a: "When your payment is confirmed, you're placed at random in one of six groups. We keep the groups balanced, and your group never changes once assigned.",
  },
  {
    q: "Can I register for a friend?",
    a: "Each adult or youth needs their own registration with their own name, so they get their own ticket. Children are added to a parent's or guardian's registration.",
  },
  {
    q: "What is the VIP Senior Men table?",
    a: `A special invitation for senior men, at ${naira(PRICES.vipTableNaira)} per table. Use the VIP form — VIP tables have their own ticket and are not part of the six groups.`,
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* HERO */}
        <section className="sky-bg relative overflow-hidden">
          <Palm className="pointer-events-none absolute -left-14 top-6 h-64 w-48 opacity-70 sm:h-80 sm:w-60 lg:-left-6" />
          <Palm flip className="pointer-events-none absolute -right-16 top-24 h-56 w-44 opacity-60 sm:h-72 sm:w-56 lg:hidden" />
          <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pl-16 lg:pt-16">
            <div className="text-center lg:text-left">
              <ResumeBanner />
              <p className="font-script text-3xl text-navy-900 sm:text-4xl">Hangout</p>
              <h1 className="mt-1 font-black uppercase leading-[0.92] tracking-tight">
                <span className="text-gold-metal block text-5xl sm:text-7xl">The Forge</span>
                <span className="text-gold-metal block text-5xl sm:text-7xl">Beach</span>
                <span className="block text-5xl text-navy-900 sm:text-7xl">Hangout</span>
              </h1>
              <div className="brush mx-auto mt-6 inline-block px-6 py-2.5 lg:mx-0">
                <p className="font-script text-lg text-white sm:text-xl">{EVENT.tagline}</p>
              </div>

              <ul className="mt-7 flex flex-wrap justify-center gap-2 text-sm font-bold lg:justify-start">
                <li className="rounded-full bg-white/80 px-4 py-2 shadow-sm">📅 Sun 20 Dec 2026</li>
                <li className="rounded-full bg-white/80 px-4 py-2 shadow-sm">⏰ 2:00 PM</li>
                <li className="rounded-full bg-white/80 px-4 py-2 shadow-sm">📍 Debojo Beach, Ibeju-Lekki</li>
              </ul>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link href="/register/general" className="btn-gold whitespace-nowrap text-lg">
                  Register now — {naira(PRICES.generalNaira)}
                </Link>
                <Link href="/register/vip" className="btn-navy whitespace-nowrap">
                  <CrownIcon className="h-5 w-5 text-gold-400" />
                  VIP Senior Men table
                </Link>
              </div>
            </div>

            <div className="relative mx-auto hidden w-full max-w-sm lg:block">
              <div className="rotate-2 overflow-hidden rounded-3xl border-4 border-white shadow-2xl">
                <Image
                  src="/flyers/general.webp"
                  alt="The Forge Beach Hangout flyer"
                  width={1000}
                  height={1092}
                  priority
                />
              </div>
            </div>
          </div>
          <Wave className="absolute bottom-0 left-0 h-10 w-full sm:h-14" />
        </section>

        {/* DETAILS STRIP */}
        <section className="bg-navy-900 text-white">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 pb-12 pt-6 sm:grid-cols-3">
            <Detail label="Date" value="Sunday 20th" sub="December 2026" />
            <Detail label="Time" value="2:00 PM" sub="West Africa Time" />
            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
              <p className="text-xs font-extrabold uppercase tracking-widest text-gold-400">Venue</p>
              <p className="mt-1 text-xl font-extrabold">{EVENT.venue}</p>
              <p className="text-sm text-white/70">{EVENT.address}</p>
              <a
                href={EVENT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-gold-400 underline underline-offset-4"
              >
                Get directions on Google Maps →
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="font-script text-2xl text-sea-500">Sun, sand &amp; fellowship</p>
              <h2 className="mt-1 text-3xl font-black uppercase sm:text-4xl">A potluck beach hangout</h2>
              <p className="mt-4 text-lg leading-relaxed text-navy-900/80">{EVENT.description}</p>
              <p className="mt-3 text-navy-900/80">
                Bring your energy, your friends, and — if you can — a little something to share for the potluck.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3">
              {[
                ["🏐", "Beach games", "Volleyball, races & more"],
                ["🍲", "Potluck", "Share food & drinks"],
                ["🙌", "Fellowship", "Real conversations"],
                ["🎶", "Good vibes", "Music & community"],
              ].map(([icon, title, text]) => (
                <li key={title} className="card p-5">
                  <span className="text-3xl" aria-hidden="true">
                    {icon}
                  </span>
                  <p className="mt-2 font-extrabold">{title}</p>
                  <p className="text-sm text-navy-900/70">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="bg-sand-200/60 py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-center text-3xl font-black uppercase sm:text-4xl">Registration</h2>
            <p className="mt-2 text-center text-navy-900/70">Choose the registration that&apos;s right for you.</p>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="card flex flex-col border-t-8 border-gold-400">
                <p className="text-sm font-extrabold uppercase tracking-widest text-sea-500">General</p>
                <h3 className="mt-1 text-2xl font-black">Adult &amp; Youth</h3>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-sand-100 p-4 text-center">
                    <p className="text-xs font-bold uppercase text-navy-900/60">Adult &amp; Youth</p>
                    <p className="text-3xl font-black">{naira(PRICES.generalNaira)}</p>
                  </div>
                  <div className="rounded-2xl bg-sand-100 p-4 text-center">
                    <p className="text-xs font-bold uppercase text-navy-900/60">Each child</p>
                    <p className="text-3xl font-black">{naira(PRICES.childNaira)}</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-2 text-sm text-navy-900/80">
                  <li>✓ Your own ticket with QR code</li>
                  <li>✓ Placed in one of six Jehovah groups</li>
                  <li>✓ Add up to {PRICES.maxChildren} accompanying children</li>
                </ul>
                <Link href="/register/general" className="btn-gold mt-6">
                  Register
                </Link>
              </div>

              <div className="card flex flex-col bg-navy-900 text-white ring-2 ring-gold-400/50">
                <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-gold-400">
                  <CrownIcon className="h-4 w-4" /> VIP Invitation
                </p>
                <h3 className="mt-1 text-2xl font-black">Senior Men</h3>
                <div className="mt-5 rounded-2xl bg-white/5 p-4 text-center ring-1 ring-gold-400/30">
                  <p className="text-gold-metal text-5xl font-black">{naira(PRICES.vipTableNaira)}</p>
                  <p className="mt-1 text-sm font-extrabold uppercase tracking-[0.3em] text-white">per table</p>
                </div>
                <ul className="mt-5 space-y-2 text-sm text-white/80">
                  <li>✓ Reserved VIP table</li>
                  <li>✓ Dedicated VIP ticket with QR code</li>
                  <li>✓ Book up to {PRICES.maxVipTables} tables at once</li>
                </ul>
                <Link href="/register/vip" className="btn-gold mt-6">
                  Reserve a VIP table
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-center text-3xl font-black uppercase sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Register", "Fill in the short form. Your total is calculated for you."],
              ["Transfer", "Send the exact amount to our OPay account. Add your registration code to the narration."],
              ["Upload proof", "Enter the transaction reference and upload your receipt."],
              ["Get your ticket", "Once we confirm the money has arrived, your ticket and group are ready."],
            ].map(([title, text], i) => (
              <li key={title} className="card relative pt-10">
                <span className="absolute -top-5 left-6 grid h-10 w-10 place-items-center rounded-full bg-gold-400 text-lg font-black shadow-[0_3px_0_0_var(--color-gold-600)]">
                  {i + 1}
                </span>
                <p className="text-lg font-extrabold">{title}</p>
                <p className="mt-1 text-sm text-navy-900/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* GROUPS */}
        <section className="bg-navy-900 py-16 text-white">
          <div className="mx-auto max-w-5xl px-4">
            <p className="text-center font-script text-2xl text-gold-400">Find your tribe</p>
            <h2 className="text-center text-3xl font-black uppercase sm:text-4xl">The six groups</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-white/70">
              Every confirmed attendee is placed at random in one of six balanced groups for games and activities.
            </p>
            <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
              {GROUPS.map((g) => (
                <li key={g.name} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                  <span
                    className="block h-2 w-12 rounded-full"
                    style={{ backgroundColor: g.colour === "#0F1B3D" ? "#ffd23f" : g.colour }}
                  />
                  <p className="mt-3 text-lg font-extrabold">{g.name}</p>
                  <p className="text-sm text-white/60">{g.meaning}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-16">
          <h2 className="text-center text-3xl font-black uppercase sm:text-4xl">Questions</h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="card group p-0 open:ring-gold-400/60">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-extrabold">
                  {f.q}
                  <span className="text-2xl text-sea-500 transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="px-6 pb-5 text-navy-900/75">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* FLYERS + CTA */}
        <section className="sky-bg relative overflow-hidden py-16">
          <div className="mx-auto max-w-5xl px-4 text-center">
            <p className="font-script text-4xl text-navy-900">Don&apos;t miss it!</p>
            <h2 className="mt-1 text-3xl font-black uppercase sm:text-4xl">Bring a friend</h2>
            <p className="mt-2 text-navy-900/70">Share the flyers with your friends and family.</p>
            <div className="mx-auto mt-8 grid max-w-3xl gap-6 sm:grid-cols-2">
              <a href="/flyers/general.webp" target="_blank" className="overflow-hidden rounded-3xl border-4 border-white shadow-xl">
                <Image src="/flyers/general.webp" alt="General registration flyer" width={1000} height={1092} />
              </a>
              <a href="/flyers/vip.webp" target="_blank" className="overflow-hidden rounded-3xl border-4 border-white shadow-xl">
                <Image src="/flyers/vip.webp" alt="VIP Senior Men invitation flyer" width={1000} height={1094} />
              </a>
            </div>
            <Link href="/register/general" className="btn-gold mt-10 text-lg">
              Register now
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Detail({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
      <p className="text-xs font-extrabold uppercase tracking-widest text-gold-400">{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
      <p className="text-sm text-white/70">{sub}</p>
    </div>
  );
}
