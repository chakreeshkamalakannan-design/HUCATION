import { redirect } from "next/navigation";
import { getSupabase } from "./supabase";

export async function me() {
  const db = await getSupabase();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/login");
  return { db, id: user.id };
}
