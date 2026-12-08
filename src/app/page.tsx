import Image from "next/image";
import Link from "next/link";
import { CrownIcon } from "@/components/brand";
import { HomeNav } from "@/components/home-nav";
import { ResumeBanner } from "@/components/resume-banner";
import { EVENT, PRICES, GROUPS, naira } from "@/lib/event";

const FAQS = [
  {
    q: "How do I pay?",
    a: "After you register you'll see our OPay account and your exact amount. Transfer from any bank app, then upload a screenshot of the payment.",
  },
  {
    q: "When do I get my ticket?",
    a: "As soon as an organiser confirms the money has arrived. We check payments several times a day. Your ticket appears on your registration page, and we may also send you the link on WhatsApp.",
  },
  {
    q: "Can I bring my children?",
    a: `Yes. Each child is ${naira(PRICES.childNaira)}. Add them on your form and they stay with you in your group.`,
  },
  {
    q: "How do the six groups work?",
    a: "When your payment is confirmed you're placed at random in a group. Groups are kept balanced and never change.",
  },
  {
    q: "Can I register for a friend?",
    a: "Each adult or youth registers with their own name so they get their own ticket.",
  },
];

const ACTIVITIES = [
  { title: "Beach games", compactTitle: "Beach games", text: "Volleyball, races and more", icon: <BallIcon /> },
  { title: "Potluck", compactTitle: "Potluck", text: "Share food and drinks", icon: <PotIcon /> },
  { title: "Fellowship", compactTitle: "Fellowship", text: "Real conversations", icon: <PeopleIcon /> },
  { title: "Good vibes", compactTitle: "Music & vibes", text: "Music and community", icon: <MusicIcon /> },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      {/* HERO */}
      <section className="relative flex min-h-[680px] flex-col text-white">
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "60% 40%" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,23,54,0.55)_0%,rgba(11,23,54,0.35)_40%,rgba(11,23,54,0.88)_100%)]" />

        <HomeNav />

        <div className="relative mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-end px-[clamp(18px,5vw,48px)] pb-16 pt-10 text-center">
          <ResumeBanner />
          <h1 className="text-[clamp(46px,9vw,104px)] font-black uppercase leading-[0.92] tracking-[-0.01em]">
            <span className="text-gold-metal block">The Forge Beach</span>
            <span className="block text-white">Hangout</span>
          </h1>
          <p className="mt-[18px] font-script text-[clamp(19px,2.4vw,24px)] text-gold-400">{EVENT.tagline}</p>

          {/* Phone: one compact chip */}
          <div className="mt-[22px] flex justify-center text-sm font-bold sm:hidden">
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-[9px]">
              Sun 20 Dec · 2:00 PM · Debojo Beach
            </span>
          </div>
          {/* Desktop: three chips */}
          <div className="mt-[22px] hidden flex-wrap justify-center gap-2 text-sm font-bold sm:flex">
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-[9px]">Sun 20 Dec 2026</span>
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-[9px]">2:00 PM</span>
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-[9px]">Debojo Beach, Ibeju-Lekki</span>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/register/general"
              className="max-w-[300px] flex-[1_1_220px] rounded-full bg-gold-400 px-6 py-[17px] text-[17px] font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00] hover:bg-gold-300"
            >
              Register now — {naira(PRICES.generalNaira)}
            </Link>
            <Link
              href="/register/vip"
              className="max-w-[300px] flex-[1_1_220px] rounded-full border-2 border-gold-400 bg-navy-900/85 px-6 py-[15px] text-base font-extrabold text-white hover:bg-navy-900"
            >
              VIP Senior Men table
            </Link>
          </div>
        </div>
      </section>

      {/* DETAILS — phone: slim bar */}
      <section className="bg-navy-900 px-[18px] py-3.5 text-white sm:hidden">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <IconTile>
              <CalendarIcon />
            </IconTile>
            <div>
              <p className="text-base font-extrabold">Sunday 20 December 2026</p>
              <p className="text-[13px] text-white/70">2:00 PM (West Africa Time)</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <IconTile>
              <PinIcon />
            </IconTile>
            <div className="min-w-0 flex-1">
              <p className="text-base font-extrabold">{EVENT.venue}</p>
              <p className="text-[13px] text-white/70">Ibeju-Lekki, Lagos</p>
            </div>
            <a
              href={EVENT.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-full bg-gold-400 px-3.5 py-[9px] text-[13px] font-extrabold text-navy-900"
            >
              Directions
            </a>
          </div>
        </div>
      </section>

      {/* DETAILS — desktop: three cards */}
      <section className="hidden bg-navy-900 px-[clamp(18px,5vw,48px)] pb-12 pt-2 text-white sm:block">
        <div className="mx-auto flex max-w-[1120px] flex-wrap gap-4">
          <div className="flex-[1_1_220px] rounded-[20px] bg-white/[0.06] p-[22px]">
            <p className="text-xs font-extrabold tracking-[0.16em] text-gold-400">DATE</p>
            <p className="mt-1.5 text-2xl font-black">Sunday 20th</p>
            <p className="mt-0.5 text-sm text-white/70">December 2026</p>
          </div>
          <div className="flex-[1_1_220px] rounded-[20px] bg-white/[0.06] p-[22px]">
            <p className="text-xs font-extrabold tracking-[0.16em] text-gold-400">TIME</p>
            <p className="mt-1.5 text-2xl font-black">2:00 PM</p>
            <p className="mt-0.5 text-sm text-white/70">West Africa Time</p>
          </div>
          <div className="flex-[1_1_280px] rounded-[20px] bg-white/[0.06] p-[22px]">
            <p className="text-xs font-extrabold tracking-[0.16em] text-gold-400">VENUE</p>
            <p className="mt-1.5 text-xl font-black">{EVENT.venue}</p>
            <p className="mt-0.5 text-sm text-white/70">Debojo Village, Ibeju-Lekki, Lagos</p>
            <a
              href={EVENT.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-block text-sm font-bold text-gold-400 underline underline-offset-4"
            >
              Get directions →
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-[clamp(18px,5vw,48px)] py-[clamp(56px,8vw,96px)]">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-10">
          <div className="flex-[1_1_380px]">
            <p className="font-script text-[26px] text-sea-500">Sun, sand &amp; fellowship</p>
            <h2 className="mt-1 text-[clamp(30px,4vw,42px)] font-black uppercase leading-[1.05]">
              A potluck beach hangout
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-navy-900/80">
              An afternoon on the beach bringing our community together through games, music, meaningful
              conversations and fellowship. Bring your energy, your friends, and a little something to share.
            </p>
          </div>

          {/* Phone: compact chips */}
          <div className="flex flex-[1_1_380px] flex-wrap gap-2.5 sm:hidden">
            {ACTIVITIES.map((a) => (
              <div
                key={a.title}
                className="flex flex-[1_1_150px] items-center gap-2.5 rounded-2xl bg-white px-3.5 py-3 shadow-[0_8px_22px_-14px_rgba(11,23,54,0.35)]"
              >
                <span className="h-[22px] w-[22px] shrink-0 text-sea-500">{a.icon}</span>
                <p className="text-[15px] font-extrabold">{a.compactTitle}</p>
              </div>
            ))}
          </div>
          {/* Desktop: full cards */}
          <div className="hidden flex-[1_1_380px] flex-wrap gap-3 sm:flex">
            {ACTIVITIES.map((a) => (
              <div
                key={a.title}
                className="flex-[1_1_160px] rounded-[22px] bg-white p-5 shadow-[0_10px_30px_-14px_rgba(11,23,54,0.3)]"
              >
                <span className="block h-[30px] w-[30px] text-sea-500">{a.icon}</span>
                <p className="mt-2.5 font-extrabold">{a.title}</p>
                <p className="mt-0.5 text-sm text-navy-900/65">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-sand-200 px-[clamp(18px,5vw,48px)] py-[clamp(56px,8vw,96px)]">
        <div className="mx-auto max-w-[1000px]">
          <h2 className="text-center text-[clamp(30px,4vw,42px)] font-black uppercase">Registration</h2>
          <div className="mt-9 flex flex-wrap gap-5">
            <div className="flex flex-[1_1_300px] flex-col rounded-[28px] border-t-8 border-gold-400 bg-white p-7">
              <p className="text-[13px] font-extrabold tracking-[0.16em] text-[#0e8fa1]">GENERAL</p>
              <h3 className="mt-1 text-[26px] font-black">Adult &amp; Youth</h3>
              <div className="mt-5 flex gap-3">
                <div className="flex-1 rounded-[18px] bg-sand-100 p-4 text-center">
                  <p className="text-[11px] font-extrabold text-navy-900/60">PER PERSON</p>
                  <p className="mt-0.5 text-[30px] font-black">{naira(PRICES.generalNaira)}</p>
                </div>
                <div className="flex-1 rounded-[18px] bg-sand-100 p-4 text-center">
                  <p className="text-[11px] font-extrabold text-navy-900/60">EACH CHILD</p>
                  <p className="mt-0.5 text-[30px] font-black">{naira(PRICES.childNaira)}</p>
                </div>
              </div>
              <ul className="mt-[18px] text-[15px] leading-[1.7] text-navy-900/80">
                <li>Your own ticket with QR code</li>
                <li>Placed in one of six Jehovah groups</li>
                <li>Bring up to {PRICES.maxChildren} children</li>
              </ul>
              <Link
                href="/register/general"
                className="mt-auto block pt-[22px] text-center"
              >
                <span className="block rounded-full bg-gold-400 p-[15px] font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00]">
                  Register
                </span>
              </Link>
            </div>
            <div className="flex flex-[1_1_300px] flex-col rounded-[28px] border-2 border-gold-400/50 bg-navy-900 p-7 text-white">
              <p className="flex items-center gap-2 text-[13px] font-extrabold tracking-[0.16em] text-gold-400">
                <CrownIcon className="h-4 w-4" /> VIP INVITATION
              </p>
              <h3 className="mt-1 text-[26px] font-black">Senior Men</h3>
              <div className="mt-5 rounded-[18px] bg-white/[0.06] p-4 text-center">
                <p className="text-gold-metal text-[44px] font-black">{naira(PRICES.vipTableNaira)}</p>
                <p className="text-[13px] font-extrabold tracking-[0.3em]">PER TABLE</p>
              </div>
              <ul className="mt-[18px] text-[15px] leading-[1.7] text-white/80">
                <li>Reserved VIP table</li>
                <li>Dedicated VIP ticket with QR code</li>
                <li>Book up to {PRICES.maxVipTables} tables</li>
              </ul>
              <Link href="/register/vip" className="mt-auto block pt-[22px] text-center">
                <span className="block rounded-full bg-gold-400 p-[15px] font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00]">
                  Reserve a VIP table
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="px-[clamp(18px,5vw,48px)] py-[clamp(56px,8vw,96px)]">
        <div className="mx-auto max-w-[1000px]">
          <h2 className="text-center text-[clamp(30px,4vw,42px)] font-black uppercase">How it works</h2>
          <ol className="mt-12 flex flex-wrap gap-x-4 gap-y-8">
            {[
              ["Register", "Your name, email and phone. That's it."],
              ["Pay & upload", "Transfer to our OPay account and upload a screenshot."],
              ["Get your ticket", "Once we confirm your payment, your ticket and group arrive."],
            ].map(([title, text], i) => (
              <li
                key={title}
                className="relative flex-[1_1_240px] rounded-3xl bg-white px-[22px] pb-[22px] pt-[34px] shadow-[0_10px_30px_-14px_rgba(11,23,54,0.3)]"
              >
                <span className="absolute -top-5 left-[22px] grid h-10 w-10 place-items-center rounded-full bg-gold-400 text-lg font-black shadow-[0_3px_0_#d99a00]">
                  {i + 1}
                </span>
                <p className="text-lg font-extrabold">{title}</p>
                <p className="mt-1 text-[15px] text-navy-900/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* GROUPS */}
      <section id="groups" className="bg-navy-900 px-[clamp(18px,5vw,48px)] py-[clamp(56px,8vw,96px)] text-white">
        <div className="mx-auto max-w-[1000px]">
          <p className="text-center font-script text-[26px] text-gold-400">Find your tribe</p>
          <h2 className="mt-0.5 text-center text-[clamp(30px,4vw,42px)] font-black uppercase">The six groups</h2>
          <p className="mx-auto mt-3 max-w-[520px] text-center text-white/70">
            Every confirmed attendee is placed at random in one of six balanced groups for games and activities.
          </p>
          <ul className="mt-9 flex flex-wrap gap-3">
            {GROUPS.map((g) => (
              <li key={g.name} className="flex-[1_1_280px] rounded-[20px] bg-white/[0.06] p-5">
                <span
                  className="block h-1.5 w-11 rounded-md"
                  style={{ backgroundColor: g.colour === "#0F1B3D" ? "#ffd23f" : g.colour === "#8E44AD" ? "#a45cc8" : g.colour }}
                />
                <p className="mt-3 text-lg font-extrabold">{g.name}</p>
                <p className="mt-0.5 text-sm text-white/60">{g.meaning}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-[clamp(18px,5vw,48px)] py-[clamp(56px,8vw,96px)]">
        <div className="mx-auto max-w-[760px]">
          <h2 className="text-center text-[clamp(30px,4vw,42px)] font-black uppercase">Questions</h2>
          <div className="mt-8 flex flex-col gap-2.5">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-[18px] bg-white px-[22px] py-[18px]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-extrabold">
                  {f.q}
                  <span className="text-2xl text-sea-500 transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-navy-900/75">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative px-[clamp(18px,5vw,48px)] py-[clamp(80px,12vw,140px)] text-center text-white">
        <Image src="/images/sunset.webp" alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: "center 60%" }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,23,54,0.55),rgba(11,23,54,0.8))]" />
        <div className="relative mx-auto max-w-[640px]">
          <p className="font-script text-[clamp(40px,6vw,60px)] text-gold-400">Don&apos;t miss it!</p>
          <h2 className="mt-1.5 text-[clamp(26px,4vw,38px)] font-black uppercase">See you on the beach</h2>
          <p className="mt-3 text-[17px] text-white/85">Sunday 20 December · 2:00 PM · {EVENT.venue}</p>
          <div className="mt-[30px] flex flex-wrap justify-center gap-3">
            <Link
              href="/register/general"
              className="max-w-[280px] flex-[1_1_220px] rounded-full bg-gold-400 px-6 py-[17px] text-[17px] font-extrabold text-navy-900 shadow-[0_4px_0_#d99a00]"
            >
              Register now
            </Link>
            <Link
              href="/register/vip"
              className="max-w-[280px] flex-[1_1_220px] rounded-full border-2 border-white px-6 py-[15px] text-base font-extrabold text-white"
            >
              VIP table
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-navy-950 px-[18px] pb-8 pt-10 text-center text-[13px] text-white/60">
        <Image
          src="/images/logo-full-white.png"
          alt="The Forge, The Ambassador Yaya, Jeremiah 51:20"
          width={800}
          height={633}
          className="mx-auto h-auto w-[180px]"
        />
        <p className="mt-[18px]">
          {EVENT.name} · {EVENT.tagline}
        </p>
      </footer>
    </main>
  );
}

function IconTile({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-400">
      <span className="h-5 w-5">{children}</span>
    </span>
  );
}

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  className: "h-full w-full",
  "aria-hidden": true,
};

function CalendarIcon() {
  return (
    <svg {...stroke}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg {...stroke}>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
function BallIcon() {
  return (
    <svg {...stroke}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a14 14 0 0 1 0 18M3.5 9h17M3.5 15h17" />
    </svg>
  );
}
function PotIcon() {
  return (
    <svg {...stroke}>
      <path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5" />
    </svg>
  );
}
function PeopleIcon() {
  return (
    <svg {...stroke}>
      <circle cx="8" cy="8" r="3" />
      <circle cx="16" cy="8" r="3" />
      <path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M10 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    </svg>
  );
}
function MusicIcon() {
  return (
    <svg {...stroke}>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </svg>
  );
}
