import Link from "next/link";
import { notFound } from "next/navigation";
import { canRecord, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ROSTER_STATUSES, formatDate, formatTime } from "@/lib/constants";
import { deleteSession, updateSession, type Mark } from "../actions";
import { AttendanceSheet } from "./AttendanceSheet";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  const supabase = await createClient();

  const [{ data: session }, { data: rows }, { data: roster }] = await Promise.all([
    supabase.from("sessions").select("id, date, start_time, type, notes").eq("id", id).maybeSingle(),
    supabase.from("attendance").select("player_id, status, arrival_time, reason").eq("session_id", id),
    supabase
      .from("players")
      .select("id, code, full_name, position, status")
      .in("status", ROSTER_STATUSES)
      .order("full_name"),
  ]);
  if (!session) notFound();

  const initial: Record<string, Mark> = Object.fromEntries((rows ?? []).map((r) => [r.player_id, r as Mark]));

  // Include anyone already marked for this session even if no longer on the roster.
  let players = roster ?? [];
  const missing = Object.keys(initial).filter((pid) => !players.some((p) => p.id === pid));
  if (missing.length) {
    const { data: extra } = await supabase.from("players").select("id, code, full_name, position, status").in("id", missing);
    players = [...players, ...(extra ?? [])].sort((a, b) => a.full_name.localeCompare(b.full_name));
  }

  const editable = canRecord(staff.role);

  return (
    <div className="space-y-4">
      <Link href="/sessions" className="text-sm text-stone-500 hover:text-maroon">‹ All sessions</Link>
      <div>
        <h1 className="text-2xl font-bold">{formatDate(session.date)}</h1>
        <p className="capitalize text-stone-600">
          {session.type}
          {session.start_time && ` · starts ${formatTime(session.start_time)}`}
        </p>
        {session.notes && <p className="mt-1 text-sm text-stone-600">{session.notes}</p>}
      </div>

      <AttendanceSheet sessionId={session.id} players={players} initial={initial} editable={editable} />

      {editable && (
        <details className="card p-4">
          <summary className="cursor-pointer text-sm font-medium text-stone-600">Edit session details</summary>
          <form action={updateSession.bind(null, session.id)} className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="date">Date</label>
              <input className="input" id="date" name="date" type="date" defaultValue={session.date} required />
            </div>
            <div>
              <label className="label" htmlFor="start_time">Start time</label>
              <input className="input" id="start_time" name="start_time" type="time" defaultValue={formatTime(session.start_time)} />
            </div>
            <div>
              <label className="label" htmlFor="type">Type</label>
              <select className="input" id="type" name="type" defaultValue={session.type}>
                <option value="training">Training</option>
                <option value="match">Match</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label" htmlFor="notes">Session notes</label>
              <textarea className="input" id="notes" name="notes" defaultValue={session.notes ?? ""} />
            </div>
            <button className="btn-ghost col-span-2 sm:col-span-1">Save details</button>
          </form>
          {staff.role === "director" && (
            <form action={deleteSession.bind(null, session.id)} className="mt-4 border-t border-stone-100 pt-3">
              <ConfirmButton message="Delete this session and all its attendance?" className="text-sm text-rose-700 hover:underline">Delete this session and its attendance</ConfirmButton>
            </form>
          )}
        </details>
      )}
    </div>
  );
}
