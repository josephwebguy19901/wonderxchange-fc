import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { canManagePlayers, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/constants";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deletePlayer, editPlayer } from "../../actions";
import { PlayerForm } from "../../PlayerForm";

export default async function EditPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) redirect(`/players/${id}`);
  const supabase = await createClient();
  const { data: player } = await supabase.from("players").select("*").eq("id", id).maybeSingle<Player>();
  if (!player) notFound();
  return (
    <div className="space-y-4">
      <Link href={`/players/${id}`} className="text-sm text-stone-500 hover:text-maroon">‹ {player.full_name}</Link>
      <h1 className="text-2xl font-bold">Edit player</h1>
      <PlayerForm action={editPlayer.bind(null, id)} player={player} submitLabel="Save changes" />
      <form action={deletePlayer.bind(null, id)} className="text-center">
        <ConfirmButton
          message={`Delete ${player.full_name} and all their attendance records? To keep their history, set them to Inactive instead.`}
          className="text-sm text-rose-700 hover:underline"
        >
          Delete player
        </ConfirmButton>
      </form>
    </div>
  );
}
