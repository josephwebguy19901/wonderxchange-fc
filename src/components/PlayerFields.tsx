import { FEET, POSITIONS, STATUSES, STATUS_LABEL, type Player } from "@/lib/constants";

/** Form fields for a player. `staff` shows the fields only staff fill in. */
export function PlayerFields({ player, staff = false }: { player?: Partial<Player>; staff?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="full_name">Full name *</label>
        <input className="input" id="full_name" name="full_name" required minLength={2} defaultValue={player?.full_name ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor="date_of_birth">Date of birth</label>
        <input className="input" id="date_of_birth" name="date_of_birth" type="date" defaultValue={player?.date_of_birth ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor="position">Position</label>
        <select className="input" id="position" name="position" defaultValue={player?.position ?? ""}>
          <option value="">—</option>
          {POSITIONS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="preferred_foot">Preferred foot</label>
        <select className="input" id="preferred_foot" name="preferred_foot" defaultValue={player?.preferred_foot ?? ""}>
          <option value="">—</option>
          {FEET.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone {staff ? "" : "*"}</label>
        <input className="input" id="phone" name="phone" type="tel" required={!staff} defaultValue={player?.phone ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" defaultValue={player?.email ?? ""} />
      </div>
      {staff && (
        <>
          <div>
            <label className="label" htmlFor="joined_on">Date joined</label>
            <input className="input" id="joined_on" name="joined_on" type="date" defaultValue={player?.joined_on ?? ""} />
          </div>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select className="input" id="status" name="status" defaultValue={player?.status ?? "active"}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="notes">Notes</label>
            <textarea className="input min-h-24" id="notes" name="notes" defaultValue={player?.notes ?? ""} />
          </div>
        </>
      )}
    </div>
  );
}
