"use client";

import { useActionState } from "react";
import { login } from "./actions";
import { Crest } from "@/components/Crest";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <main className="flex min-h-dvh items-center justify-center bg-maroon px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center text-white">
          <Crest size={72} />
          <h1 className="mt-3 text-2xl font-bold">Wonderxchange FC</h1>
          <p className="text-gold-light">Staff login</p>
        </div>
        <form action={action} className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
          <button className="btn w-full" disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
        </form>
      </div>
    </main>
  );
}
