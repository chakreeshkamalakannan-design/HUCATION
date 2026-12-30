"use server";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export async function saveVision(form: FormData) {
  const supabase = await getSupabase();
  const user = (await supabase?.auth.getUser())?.data.user;
  if (!supabase || !user) redirect("/login");
  const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
  const { error } = await supabase.from("visions").upsert({
    user_id: user.id,
    display_name: text("display_name", 60),
    dream: text("dream", 1000),
    interests: text("interests", 500),
    learning: text("learning", 500),
    visibility: ["members", "public"].includes(String(form.get("visibility"))) ? String(form.get("visibility")) : "private",
  });
  redirect(error ? "/vision?m=fail" : "/vision?m=saved");
}

export async function signOut() {
  await (await getSupabase())?.auth.signOut();
  redirect("/");
}
