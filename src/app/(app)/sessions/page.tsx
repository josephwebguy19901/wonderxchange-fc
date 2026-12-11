import Link from "next/link";
import { canRecord, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatTime } from "@/lib/constants";
import { NewSessionForm } from "./NewSessionForm";

type Row = {
  id: string;
  date: string;
  start_time: string | null;
  type: string;
  attendance: { status: string }[];
};

export default async function SessionsPage() {
  const staff = await getStaff();
  const supabase = await createClient();
  const { data } = await supabase
    .from("sessions")
    .select("id, date, start_time, type, attendance(status)")
    .order("date", { ascending: false })
    .order("start_time", { ascending: false, nullsFirst: false })
    .limit(60);
  const sessions = (data ?? []) as Row[];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Attendance</h1>
      {canRecord(staff.role) && <NewSessionForm />}

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">Recent sessions</h2>
        {sessions.length === 0 ? (
          <p className="card p-6 text-center text-stone-500">No sessions yet. Start one above at your next training.</p>
        ) : (
          <ul className="card divide-y divide-stone-100">
            {sessions.map((s) => {
              const count = (st: string) => s.attendance.filter((a) => a.status === st).length;
              return (
                <li key={s.id}>
                  <Link href={`/sessions/${s.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50">
                    <div className="flex-1">
                      <div className="font-medium">
                        {formatDate(s.date)}
                        {s.start_time && <span className="text-stone-500"> · {formatTime(s.start_time)}</span>}
                      </div>
                      <div className="text-xs capitalize text-stone-500">{s.type}</div>
                    </div>
                    {s.attendance.length === 0 ? (
                      <span className="text-xs text-amber-700">Not taken</span>
                    ) : (
                      <div className="flex gap-2 text-sm font-medium">
                        <span className="text-emerald-700">✓{count("present")}</span>
                        <span className="text-amber-600">⏱{count("late")}</span>
                        <span className="text-rose-700">✗{count("absent")}</span>
                      </div>
                    )}
                    <span className="text-stone-400">›</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
