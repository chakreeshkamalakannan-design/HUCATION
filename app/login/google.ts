"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export async function google() {
  const db = await getSupabase();
  if (!db) redirect("/login?m=setup");
  const origin = (await headers()).get("origin");
  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  redirect(error || !data.url ? "/login?m=linkfail" : data.url);
}
