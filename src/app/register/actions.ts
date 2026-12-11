"use server";

import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/server";
import { field } from "@/lib/constants";

export async function register(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  // Always register as the public (anonymous) role, even if staff are logged in.
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const full_name = field(form, "full_name");
  if (!full_name || full_name.length < 2) return { error: "Please enter your full name." };
  if (!field(form, "phone")) return { error: "Please enter a phone number." };

  const { error } = await supabase.from("players").insert({
    full_name,
    date_of_birth: field(form, "date_of_birth"),
    position: field(form, "position"),
    preferred_foot: field(form, "preferred_foot"),
    phone: field(form, "phone"),
    email: field(form, "email"),
  });
  if (error) return { error: "Something went wrong. Please try again." };
  redirect("/register/thanks");
}
