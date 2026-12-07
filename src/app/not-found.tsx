import Link from "next/link";
import { SiteHeader } from "@/components/brand";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-script text-3xl text-sea-500">Oops</p>
        <h1 className="text-3xl font-black">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-navy-900/70">
          If you were looking for your registration, please check the link you saved, or register again — we&apos;ll
          bring you back to your existing registration if you use the same details.
        </p>
        <Link href="/" className="btn-gold mt-8">
          Go to the homepage
        </Link>
      </main>
    </>
  );
}
