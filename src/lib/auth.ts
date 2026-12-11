import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Role = "director" | "coach" | "ceo";
export type Staff = { id: string; email: string; name: string; role: Role };

/** The logged-in staff member. Redirects to login / no-access otherwise. */
export const getStaff = cache(async (): Promise<Staff> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .single();

  if (!profile?.role) redirect("/no-access");
  return {
    id: user.id,
    email: user.email ?? "",
    name: profile.full_name || user.email || "Staff",
    role: profile.role as Role,
  };
});

export const canRecord = (role: Role) => role === "director" || role === "coach";
export const canManagePlayers = (role: Role) => role === "director";
