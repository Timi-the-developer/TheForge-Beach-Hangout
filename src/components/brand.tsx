import Image from "next/image";
import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2" aria-label="The Forge Beach Hangout home">
      <Image
        src={light ? "/images/logo-mark-white.png" : "/images/logo-mark-navy.png"}
        alt="The Forge logo"
        width={44}
        height={36}
        className="h-9 w-auto"
      />
      <span className={`leading-none ${light ? "text-white" : "text-navy-900"}`}>
        <span className="block text-[11px] font-extrabold tracking-[0.18em]">THE FORGE</span>
        <span className="block font-script text-lg -mt-0.5 text-gold-500">Beach Hangout</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-navy-900/10 bg-sand-100/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="flex items-center gap-2 text-sm font-bold">
          <Link href="/register/vip" className="hidden rounded-full px-3 py-2 hover:bg-navy-900/5 sm:inline-block">
            VIP tables
          </Link>
          <Link href="/register/general" className="rounded-full bg-navy-900 px-4 py-2 text-white hover:bg-navy-800">
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-10 text-center text-sm">
        <Logo light />
        <p className="font-script text-xl text-gold-400">Don&apos;t miss it!</p>
        <p>Connect • Fellowship • Grow in Christ</p>
      </div>
    </footer>
  );
}

export function CrownIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19 18H5L3 8.5Z" />
      <rect x="5" y="19" width="14" height="2" rx="1" />
    </svg>
  );
}

export function Palm({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 200 260"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path d="M108 255c-6-60-2-118 14-170" stroke="#5b3a1e" strokeWidth="9" fill="none" strokeLinecap="round" />
      <g fill="#1f7a3a">
        <path d="M122 86c-30-30-75-35-112-18 38-4 72 6 112 18Z" />
        <path d="M122 86c-18-44-58-66-98-66 36 12 64 34 98 66Z" />
        <path d="M122 86c10-42 44-68 78-72-30 16-52 40-78 72Z" />
        <path d="M122 86c38-20 70-14 78 10-28-14-52-14-78-10Z" />
        <path d="M122 86c-8 30-32 56-62 70 20-26 40-48 62-70Z" />
      </g>
      <g fill="#2f9e4f">
        <path d="M122 86c-24-20-60-24-90-12 32 0 60 4 90 12Z" />
        <path d="M122 86c18-30 46-46 70-48-24 14-44 28-70 48Z" />
      </g>
    </svg>
  );
}

export function Wave({ className = "", fill = "#0b1736" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        fill={fill}
        d="M0 40c120-28 240-28 360 0s240 28 360 0 240-28 360 0 240 28 360 0v40H0Z"
      />
    </svg>
  );
}
