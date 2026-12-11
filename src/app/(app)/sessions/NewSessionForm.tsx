"use client";

import { useActionState, useState } from "react";
import { createSession } from "./actions";

function localToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function NewSessionForm() {
  const [state, action, pending] = useActionState(createSession, {});
  const [today] = useState(localToday);
  return (
    <form action={action} className="card p-4">
      <h2 className="mb-3 font-semibold">Start a session</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="label" htmlFor="date">Date</label>
          <input className="input" id="date" name="date" type="date" defaultValue={today} required suppressHydrationWarning />
        </div>
        <div>
          <label className="label" htmlFor="start_time">Start time</label>
          <input className="input" id="start_time" name="start_time" type="time" />
        </div>
        <div>
          <label className="label" htmlFor="type">Type</label>
          <select className="input" id="type" name="type" defaultValue="training">
            <option value="training">Training</option>
            <option value="match">Match</option>
          </select>
        </div>
        <div className="col-span-2 flex items-end sm:col-span-1">
          <button className="btn w-full" disabled={pending}>{pending ? "Starting…" : "Take attendance →"}</button>
        </div>
      </div>
      {state.error && <p className="mt-2 text-sm text-rose-700">{state.error}</p>}
    </form>
  );
}
