"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#pricing", label: "Pricing" },
  { href: "#how", label: "How it works" },
  { href: "#groups", label: "Groups" },
  { href: "#faq", label: "FAQ" },
];

/** Top bar over the homepage photo: logo, links on desktop, ☰ dropdown on phones. */
export function HomeNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="relative z-10 flex items-center justify-between gap-4 px-[clamp(18px,5vw,48px)] py-4">
        <Link href="/" className="flex items-center gap-2.5 text-white" aria-label="The Forge Beach Hangout home">
          <Image src="/images/logo-mark-white.png" alt="The Forge logo" width={49} height={40} priority className="h-10 w-auto" />
          <span className="leading-none">
            <span className="block text-xs font-extrabold tracking-[0.18em]">THE FORGE</span>
            <span className="block font-script text-lg text-gold-400">Beach Hangout</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 text-sm font-bold md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3 py-2.5 text-white hover:bg-white/10">
              {l.label}
            </a>
          ))}
          <Link
            href="/register/general"
            className="ml-2 rounded-full bg-gold-400 px-5 py-[11px] font-extrabold text-navy-900 hover:bg-gold-300"
          >
            Register
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="grid h-11 w-11 place-items-center rounded-xl bg-white/15 md:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
      </header>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-3 top-[76px] z-20 flex flex-col rounded-[20px] bg-navy-900 p-2.5 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)] md:hidden"
        >
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`px-3.5 py-3.5 text-base font-bold text-white ${i < LINKS.length - 1 ? "border-b border-white/[0.08]" : ""}`}
            >
              {l.label}
            </a>
          ))}
          <Link
            href="/register/general"
            className="mt-1.5 rounded-full bg-gold-400 p-[15px] text-center text-base font-extrabold text-navy-900"
          >
            Register
          </Link>
        </nav>
      )}
    </>
  );
}
