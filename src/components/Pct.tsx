/** A percentage coloured by how healthy it is. */
export function Pct({ value }: { value: number | null }) {
  if (value === null || value === undefined) return <span className="text-stone-400">–</span>;
  const color = value >= 85 ? "text-emerald-700" : value >= 70 ? "text-amber-600" : "text-rose-700";
  return <span className={`font-semibold ${color}`}>{value}%</span>;
}
