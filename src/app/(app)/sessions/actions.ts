"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canRecord, getStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { field } from "@/lib/constants";

export async function createSession(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const staff = await getStaff();
  if (!canRecord(staff.role)) return { error: "You can't create sessions." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sessions")
    .insert({
      date: field(form, "date"),
      start_time: field(form, "start_time"),
      type: field(form, "type") ?? "training",
      created_by: staff.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Could not create the session." };
  redirect(`/sessions/${data.id}`);
}

export async function updateSession(sessionId: string, form: FormData) {
  const staff = await getStaff();
  if (!canRecord(staff.role)) return;
  const supabase = await createClient();
  await supabase
    .from("sessions")
    .update({
      date: field(form, "date"),
      start_time: field(form, "start_time"),
      type: field(form, "type") ?? "training",
      notes: field(form, "notes"),
    })
    .eq("id", sessionId);
  revalidatePath(`/sessions/${sessionId}`);
}

export async function deleteSession(sessionId: string) {
  const staff = await getStaff();
  if (staff.role !== "director") return;
  const supabase = await createClient();
  await supabase.from("sessions").delete().eq("id", sessionId);
  redirect("/sessions");
}

export type Mark = {
  player_id: string;
  status: "present" | "late" | "absent" | null;
  arrival_time: string | null;
  reason: string | null;
};

export async function saveAttendance(sessionId: string, marks: Mark[]): Promise<{ error?: string }> {
  const staff = await getStaff();
  if (!canRecord(staff.role)) return { error: "You can't record attendance." };
  const supabase = await createClient();

  const now = new Date().toISOString();
  const rows = marks
    .filter((m) => m.status)
    .map((m) => ({
      session_id: sessionId,
      player_id: m.player_id,
      status: m.status,
      arrival_time: m.status === "absent" ? null : m.arrival_time || null,
      reason: m.status === "present" ? null : m.reason?.trim() || null,
      updated_at: now,
    }));
  const cleared = marks.filter((m) => !m.status).map((m) => m.player_id);

  if (rows.length) {
    const { error } = await supabase.from("attendance").upsert(rows);
    if (error) return { error: "Could not save. Check your connection and try again." };
  }
  if (cleared.length) {
    await supabase.from("attendance").delete().eq("session_id", sessionId).in("player_id", cleared);
  }
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/players");
  return {};
}
