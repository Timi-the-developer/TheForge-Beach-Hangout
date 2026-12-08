"use client";

import { useActionState, useState } from "react";
import { signIn } from "@/app/admin/actions";

const field =
  "w-full rounded-xl border-2 border-navy-900/15 px-3.5 py-3 text-base outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-400/25";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="mt-5 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-extrabold">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-extrabold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      {state && !state.ok && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700" role="alert">{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
