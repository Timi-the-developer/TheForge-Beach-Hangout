import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Organiser sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-navy-900 px-4 py-10">
      <div className="w-full max-w-sm">
        <Image src="/images/logo-full-white.png" alt="The Forge" width={800} height={633} className="mx-auto h-auto w-40" priority />
        <div className="mt-8 rounded-3xl bg-white p-6">
          <h1 className="text-xl font-black">Organiser sign in</h1>
          <p className="mt-1 text-sm text-navy-900/60">For The Forge Beach Hangout team only.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
