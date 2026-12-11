"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canManagePlayers, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { field, STATUSES, type PlayerStatus } from "@/lib/constants";

function playerFromForm(form: FormData) {
  const status = field(form, "status") as PlayerStatus | null;
  return {
    full_name: field(form, "full_name") ?? "",
    date_of_birth: field(form, "date_of_birth"),
    position: field(form, "position"),
    preferred_foot: field(form, "preferred_foot"),
    phone: field(form, "phone"),
    email: field(form, "email"),
    joined_on: field(form, "joined_on") ?? new Date().toISOString().slice(0, 10),
    status: status && STATUSES.includes(status) ? status : "active",
    notes: field(form, "notes"),
  };
}

export async function addPlayer(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) return { error: "Only the Technical Director can add players." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("players").insert(playerFromForm(form)).select("id").single();
  if (error || !data) return { error: "Could not add the player." };
  revalidatePath("/players");
  redirect(`/players/${data.id}`);
}

export async function editPlayer(id: string, _prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) return { error: "Only the Technical Director can edit players." };
  const supabase = await createClient();
  const { error } = await supabase.from("players").update(playerFromForm(form)).eq("id", id);
  if (error) return { error: "Could not save changes." };
  revalidatePath("/players");
  revalidatePath(`/players/${id}`);
  redirect(`/players/${id}`);
}

export async function setPlayerStatus(id: string, status: PlayerStatus) {
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) return;
  const supabase = await createClient();
  await supabase.from("players").update({ status }).eq("id", id);
  revalidatePath("/players");
  revalidatePath(`/players/${id}`);
}

export async function deletePlayer(id: string) {
  const staff = await getStaff();
  if (!canManagePlayers(staff.role)) return;
  const supabase = await createClient();
  await supabase.from("players").delete().eq("id", id);
  revalidatePath("/players");
  redirect("/players");
}
