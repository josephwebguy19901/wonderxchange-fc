export const POSITIONS = [
  "Goalkeeper",
  "Centre-back",
  "Full-back",
  "Defensive midfield",
  "Central midfield",
  "Attacking midfield",
  "Winger",
  "Striker",
];

export const FEET = ["Right", "Left", "Both"];

export const STATUSES = ["registered", "active", "trial", "injured", "inactive"] as const;
export type PlayerStatus = (typeof STATUSES)[number];

/** Players who appear on the attendance sheet. */
export const ROSTER_STATUSES: PlayerStatus[] = ["active", "trial", "injured"];

export const STATUS_LABEL: Record<PlayerStatus, string> = {
  registered: "New",
  active: "Active",
  trial: "Trial",
  injured: "Injured",
  inactive: "Inactive",
};

export const STATUS_STYLE: Record<PlayerStatus, string> = {
  registered: "bg-amber-100 text-amber-900",
  active: "bg-emerald-100 text-emerald-900",
  trial: "bg-sky-100 text-sky-900",
  injured: "bg-rose-100 text-rose-900",
  inactive: "bg-stone-200 text-stone-700",
};

export type Player = {
  id: string;
  code: string;
  full_name: string;
  date_of_birth: string | null;
  position: string | null;
  preferred_foot: string | null;
  phone: string | null;
  email: string | null;
  joined_on: string;
  status: PlayerStatus;
  notes: string | null;
};

export type PlayerStats = {
  player_id: string;
  sessions: number;
  on_time: number;
  late: number;
  absent: number;
  attendance_pct: number | null;
  punctuality_pct: number | null;
};

export function age(dob: string | null): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(t: string | null): string {
  return t ? t.slice(0, 5) : "";
}

/** Text from a form field, or null if empty. */
export function field(form: FormData, name: string): string | null {
  const v = form.get(name);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}
