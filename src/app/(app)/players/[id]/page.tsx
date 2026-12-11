import Link from "next/link";
import { notFound } from "next/navigation";
import { canManagePlayers, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABEL, STATUS_STYLE, age, formatDate, formatTime, type Player, type PlayerStats } from "@/lib/constants";
import { Pct } from "@/components/Pct";

type HistoryRow = {
  status: "present" | "late" | "absent";
  arrival_time: string | null;
  reason: string | null;
  sessions: { id: string; date: string; type: string; start_time: string | null } | null;
};

const MARK = {
  present: { label: "On time", style: "text-emerald-700" },
  late: { label: "Late", style: "text-amber-600" },
  absent: { label: "Absent", style: "text-rose-700" },
};

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  const supabase = await createClient();

  const [{ data: player }, { data: stats }, { data: history }] = await Promise.all([
    supabase.from("players").select("*").eq("id", id).maybeSingle<Player>(),
    supabase.from("player_stats").select("*").eq("player_id", id).maybeSingle<PlayerStats>(),
    supabase
      .from("attendance")
      .select("status, arrival_time, reason, sessions(id, date, type, start_time)")
      .eq("player_id", id)
      .returns<HistoryRow[]>(),
  ]);
  if (!player) notFound();

  const rows = (history ?? [])
    .filter((h) => h.sessions)
    .sort((a, b) => b.sessions!.date.localeCompare(a.sessions!.date))
    .slice(0, 30);

  const playerAge = age(player.date_of_birth);
  const details: [string, string | null][] = [
    ["Age", playerAge !== null ? `${playerAge} (${formatDate(player.date_of_birth!)})` : null],
    ["Position", player.position],
    ["Preferred foot", player.preferred_foot],
    ["Phone", player.phone],
    ["Email", player.email],
    ["Joined", formatDate(player.joined_on)],
  ];

  return (
    <div className="space-y-5">
      <Link href="/players" className="text-sm text-stone-500 hover:text-maroon">‹ Players</Link>

      <div className="flex items-start gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-maroon text-lg font-bold text-gold">
          {player.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold leading-tight">{player.full_name}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-stone-600">
            {player.code}
            <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[player.status]}`}>
              {STATUS_LABEL[player.status]}
            </span>
          </div>
        </div>
        {canManagePlayers(staff.role) && (
          <Link href={`/players/${id}/edit`} className="btn-ghost py-1.5 text-sm">Edit</Link>
        )}
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Attendance", <Pct key="a" value={stats?.attendance_pct ?? null} />],
          ["Punctuality", <Pct key="p" value={stats?.punctuality_pct ?? null} />],
          ["Late", <span key="l" className="font-semibold text-amber-600">{stats?.late ?? 0}</span>],
          ["Absent", <span key="ab" className="font-semibold text-rose-700">{stats?.absent ?? 0}</span>],
        ].map(([label, value]) => (
          <div key={label as string} className="card p-3 text-center">
            <div className="text-2xl">{value}</div>
            <div className="text-xs uppercase tracking-wide text-stone-500">{label}</div>
          </div>
        ))}
      </section>
      <p className="-mt-2 text-xs text-stone-500">Based on {stats?.sessions ?? 0} recorded sessions.</p>

      <section className="card p-4">
        <h2 className="mb-2 font-semibold">Details</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          {details.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-stone-500">{k}</dt>
              <dd>{v ?? <span className="text-stone-400">–</span>}</dd>
            </div>
          ))}
        </dl>
        {player.notes && (
          <div className="mt-3 border-t border-stone-100 pt-3 text-sm">
            <div className="mb-1 text-stone-500">Notes</div>
            <p className="whitespace-pre-wrap">{player.notes}</p>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">Attendance history</h2>
        {rows.length === 0 ? (
          <p className="card p-4 text-sm text-stone-500">No attendance recorded yet.</p>
        ) : (
          <ul className="card divide-y divide-stone-100 text-sm">
            {rows.map((r) => (
              <li key={r.sessions!.id}>
                <Link href={`/sessions/${r.sessions!.id}`} className="flex items-center gap-3 px-4 py-2 hover:bg-stone-50">
                  <span className="flex-1">
                    {formatDate(r.sessions!.date)}
                    <span className="text-stone-500 capitalize"> · {r.sessions!.type}</span>
                  </span>
                  <span className="text-right">
                    <span className={`font-medium ${MARK[r.status].style}`}>{MARK[r.status].label}</span>
                    {r.arrival_time && <span className="text-stone-500"> {formatTime(r.arrival_time)}</span>}
                    {r.reason && <span className="block text-xs text-stone-500">{r.reason}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
