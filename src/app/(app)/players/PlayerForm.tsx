"use client";

import { useActionState } from "react";
import { PlayerFields } from "@/components/PlayerFields";
import type { Player } from "@/lib/constants";

type Action = (prev: { error?: string }, form: FormData) => Promise<{ error?: string }>;

export function PlayerForm({ action, player, submitLabel }: { action: Action; player?: Partial<Player>; submitLabel: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="card space-y-5 p-5">
      <PlayerFields player={player} staff />
      {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
      <button className="btn w-full sm:w-auto" disabled={pending}>{pending ? "Saving…" : submitLabel}</button>
    </form>
  );
}
