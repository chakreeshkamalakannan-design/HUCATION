"use server";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export async function authenticate(form: FormData) {
  const supabase = await getSupabase();
  if (!supabase) redirect("/login?m=setup");
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");

  if (form.get("intent") === "signup") {
    if (form.get("adult") !== "on") redirect("/login?m=age");
    const { error } = await supabase.auth.signUp({ email, password });
    redirect(error ? "/login?m=signupfail" : "/login?m=check");
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  redirect(error ? "/login?m=loginfail" : "/vision");
}
