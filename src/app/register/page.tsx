"use client";

import { useActionState } from "react";
import { register } from "./actions";
import { Crest } from "@/components/Crest";
import { PlayerFields } from "@/components/PlayerFields";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(register, {});
  return (
    <main className="min-h-dvh">
      <header className="bg-maroon px-4 pb-10 pt-8 text-center text-white">
        <div className="flex justify-center"><Crest size={64} /></div>
        <h1 className="mt-3 text-2xl font-bold">Wonderxchange FC</h1>
        <p className="text-gold-light">Player registration</p>
      </header>
      <form action={action} className="card mx-auto -mt-6 mb-10 max-w-lg space-y-5 p-6">
        <PlayerFields />
        {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Sending…" : "Register"}</button>
        <p className="text-center text-xs text-stone-500">Your details are only used by Wonderxchange FC staff.</p>
      </form>
    </main>
  );
}
