import Link from "next/link";
import { redirect } from "next/navigation";
import { canManagePlayers, getStaff } from "@/lib/auth";
import { addPlayer } from "../actions";
import { PlayerForm } from "../PlayerForm";

export default async function NewPlayerPage() {
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) redirect("/players");
  return (
    <div className="space-y-4">
      <Link href="/players" className="text-sm text-stone-500 hover:text-maroon">‹ Players</Link>
      <h1 className="text-2xl font-bold">Add player</h1>
      <PlayerForm action={addPlayer} submitLabel="Add player" />
    </div>
  );
}
