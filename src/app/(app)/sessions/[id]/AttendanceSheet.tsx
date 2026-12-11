"use client";

import { useMemo, useState, useTransition } from "react";
import { saveAttendance, type Mark } from "../actions";

type Status = "present" | "late" | "absent";
type RosterPlayer = { id: string; code: string; full_name: string; position: string | null; status: string };

const REASONS = ["Sick", "Injured", "School / work", "Travel", "Family", "Transport", "No reason given"];

const BUTTONS: { value: Status; label: string; on: string }[] = [
  { value: "present", label: "✓", on: "bg-emerald-600 text-white border-emerald-600" },
  { value: "late", label: "⏱", on: "bg-amber-500 text-white border-amber-500" },
  { value: "absent", label: "✗", on: "bg-rose-600 text-white border-rose-600" },
];

export function AttendanceSheet({
  sessionId,
  players,
  initial,
  editable,
}: {
  sessionId: string;
  players: RosterPlayer[];
  initial: Record<string, Mark>;
  editable: boolean;
}) {
  const blank = (id: string): Mark => ({ player_id: id, status: null, arrival_time: null, reason: null });
  const [marks, setMarks] = useState<Record<string, Mark>>(() =>
    Object.fromEntries(players.map((p) => [p.id, initial[p.id] ?? blank(p.id)])),
  );
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const counts = useMemo(() => {
    const c = { present: 0, late: 0, absent: 0, none: 0 };
    Object.values(marks).forEach((m) => (m.status ? c[m.status]++ : c.none++));
    return c;
  }, [marks]);

  function update(id: string, patch: Partial<Mark>) {
    setMarks((m) => ({ ...m, [id]: { ...m[id], ...patch } }));
    setDirty(true);
    setMessage(null);
  }

  function setStatus(id: string, status: Status) {
    update(id, { status: marks[id].status === status ? null : status });
  }

  function markRestPresent() {
    setMarks((m) =>
      Object.fromEntries(Object.entries(m).map(([id, mk]) => [id, mk.status ? mk : { ...mk, status: "present" as const }])),
    );
    setDirty(true);
  }

  function save() {
    startSaving(async () => {
      const res = await saveAttendance(sessionId, Object.values(marks));
      if (res.error) setMessage({ ok: false, text: res.error });
      else {
        setDirty(false);
        setMessage({ ok: true, text: "Saved ✓" });
      }
    });
  }

  if (players.length === 0) {
    return (
      <p className="card p-6 text-center text-stone-500">
        No active players yet. Go to Players and set players to Active, Trial or Injured.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-medium text-emerald-700">✓ {counts.present} present</span>
        <span className="font-medium text-amber-600">⏱ {counts.late} late</span>
        <span className="font-medium text-rose-700">✗ {counts.absent} absent</span>
        {counts.none > 0 && <span className="text-stone-500">{counts.none} not marked</span>}
        {editable && counts.none > 0 && (
          <button onClick={markRestPresent} className="ml-auto rounded-md border border-emerald-600 px-3 py-1 text-emerald-700 hover:bg-emerald-50">
            Mark rest present
          </button>
        )}
      </div>

      <ul className="card divide-y divide-stone-100">
        {players.map((p) => {
          const m = marks[p.id];
          return (
            <li key={p.id} className="px-3 py-2.5">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{p.full_name}</div>
                  <div className="text-xs text-stone-500">
                    {p.code}
                    {p.position && ` · ${p.position}`}
                    {p.status === "injured" && <span className="text-rose-600"> · injured</span>}
                    {p.status === "trial" && <span className="text-sky-700"> · trial</span>}
                  </div>
                </div>
                {BUTTONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    disabled={!editable}
                    onClick={() => setStatus(p.id, b.value)}
                    aria-label={b.value}
                    aria-pressed={m.status === b.value}
                    className={`h-11 w-11 shrink-0 rounded-lg border text-lg font-bold ${
                      m.status === b.value ? b.on : "border-stone-300 bg-white text-stone-400"
                    } ${editable ? "" : "cursor-default"}`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              {(m.status === "late" || m.status === "absent") && (
                <div className="mt-2 flex gap-2">
                  {m.status === "late" && (
                    <input
                      type="time"
                      aria-label="Arrival time"
                      className="input w-32 py-1.5 text-sm"
                      value={m.arrival_time?.slice(0, 5) ?? ""}
                      disabled={!editable}
                      onChange={(e) => update(p.id, { arrival_time: e.target.value || null })}
                    />
                  )}
                  <input
                    list="reasons"
                    placeholder="Reason (optional)"
                    className="input flex-1 py-1.5 text-sm"
                    value={m.reason ?? ""}
                    disabled={!editable}
                    onChange={(e) => update(p.id, { reason: e.target.value })}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <datalist id="reasons">
        {REASONS.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      {editable && (
        <div className="sticky bottom-20 z-10 flex items-center gap-3 rounded-xl bg-white/95 p-3 shadow-lg ring-1 ring-stone-200 backdrop-blur sm:bottom-4">
          <span className={`text-sm ${message ? (message.ok ? "text-emerald-700" : "text-rose-700") : "text-stone-500"}`}>
            {message?.text ?? (dirty ? "Unsaved changes" : "Tap ✓ ⏱ ✗ for each player")}
          </span>
          <button onClick={save} disabled={saving || !dirty} className="btn ml-auto">
            {saving ? "Saving…" : "Save attendance"}
          </button>
        </div>
      )}
    </div>
  );
}
