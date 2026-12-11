import Link from "next/link";
import { headers } from "next/headers";
import { canManagePlayers, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABEL, STATUS_STYLE, type Player, type PlayerStats } from "@/lib/constants";
import { CopyLink } from "@/components/CopyLink";
import { Pct } from "@/components/Pct";
import { setPlayerStatus } from "./actions";

type Search = { q?: string; show?: string; sort?: string };

export default async function PlayersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { q = "", show = "squad", sort = "name" } = await searchParams;
  const staff = await getStaff();
  const isDirector = canManagePlayers(staff.role);
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const supabase = await createClient();

  const [{ data: players }, { data: stats }] = await Promise.all([
    supabase.from("players").select("*").order("full_name").returns<Player[]>(),
    supabase.from("player_stats").select("*").returns<PlayerStats[]>(),
  ]);
  const statsById = new Map((stats ?? []).map((s) => [s.player_id, s]));
  const all = players ?? [];

  const newRegs = all.filter((p) => p.status === "registered");
  let list = all.filter((p) =>
    show === "all" ? true : show === "inactive" ? p.status === "inactive" : !["inactive", "registered"].includes(p.status),
  );
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((p) => p.full_name.toLowerCase().includes(needle) || p.code.toLowerCase().includes(needle));
  }
  if (sort === "attendance" || sort === "punctuality") {
    const key = sort === "attendance" ? "attendance_pct" : "punctuality_pct";
    list = [...list].sort((a, b) => (statsById.get(a.id)?.[key] ?? 101) - (statsById.get(b.id)?.[key] ?? 101));
  }

  const tab = (value: string, label: string) => (
    <Link
      href={{ query: { ...(q && { q }), show: value, sort } }}
      className={`rounded-full px-3 py-1 text-sm ${show === value ? "bg-maroon text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Players</h1>
        {isDirector && <Link href="/players/new" className="btn py-2 text-sm">+ Add player</Link>}
      </div>

      {isDirector && newRegs.length > 0 && (
        <section className="card border-amber-300 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-900">New registrations ({newRegs.length})</h2>
          <ul className="mt-2 divide-y divide-amber-200">
            {newRegs.map((p) => (
              <li key={p.id} className="flex items-center gap-2 py-2">
                <Link href={`/players/${p.id}`} className="flex-1 font-medium hover:underline">
                  {p.full_name}
                  <span className="text-xs font-normal text-stone-500"> · {p.position ?? "no position"} · {p.phone}</span>
                </Link>
                <form action={setPlayerStatus.bind(null, p.id, "active")}>
                  <button className="rounded-md bg-emerald-600 px-3 py-1 text-sm font-medium text-white">Activate</button>
                </form>
                <form action={setPlayerStatus.bind(null, p.id, "trial")}>
                  <button className="rounded-md bg-white px-3 py-1 text-sm ring-1 ring-stone-300">Trial</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <form className="flex gap-2">
        <input type="hidden" name="show" value={show} />
        <input className="input flex-1" name="q" placeholder="Search name or WX code" defaultValue={q} />
        <select className="input w-auto" name="sort" defaultValue={sort} aria-label="Sort">
          <option value="name">A–Z</option>
          <option value="attendance">Lowest attendance</option>
          <option value="punctuality">Lowest punctuality</option>
        </select>
        <button className="btn-ghost">Go</button>
      </form>
      <div className="flex gap-2">
        {tab("squad", "Squad")}
        {tab("inactive", "Inactive")}
        {tab("all", "All")}
      </div>

      {list.length === 0 ? (
        <p className="card p-6 text-center text-stone-500">No players here.</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-stone-100 bg-stone-50 px-4 py-2 text-xs font-semibold uppercase text-stone-500 sm:grid-cols-[1fr_auto_auto_auto_auto]">
            <span>Player</span>
            <span className="w-14 text-right">Attend.</span>
            <span className="w-14 text-right">Punct.</span>
            <span className="hidden w-12 text-right sm:block">Late</span>
            <span className="hidden w-12 text-right sm:block">Absent</span>
          </div>
          <ul className="divide-y divide-stone-100">
            {list.map((p) => {
              const s = statsById.get(p.id);
              return (
                <li key={p.id}>
                  <Link
                    href={`/players/${p.id}`}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 px-4 py-2.5 hover:bg-stone-50 sm:grid-cols-[1fr_auto_auto_auto_auto]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{p.full_name}</div>
                      <div className="flex items-center gap-1.5 text-xs text-stone-500">
                        {p.code}
                        {p.position && ` · ${p.position}`}
                        {p.status !== "active" && (
                          <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[p.status]}`}>
                            {STATUS_LABEL[p.status]}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="w-14 text-right"><Pct value={s?.attendance_pct ?? null} /></span>
                    <span className="w-14 text-right"><Pct value={s?.punctuality_pct ?? null} /></span>
                    <span className="hidden w-12 text-right text-amber-600 sm:block">{s?.late ?? 0}</span>
                    <span className="hidden w-12 text-right text-rose-700 sm:block">{s?.absent ?? 0}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {isDirector && (
        <section className="card p-4">
          <h2 className="mb-1 font-semibold">Registration link</h2>
          <p className="mb-2 text-sm text-stone-600">Send this to players (WhatsApp, etc.). New sign-ups appear at the top of this page.</p>
          <CopyLink url={origin + "/register"} />
        </section>
      )}
    </div>
  );
}
