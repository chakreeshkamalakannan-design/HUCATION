"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export async function authenticate(form: FormData) {
  const db = await getSupabase();
  if (!db) redirect("/login?m=setup");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const intent = form.get("intent");
  const callback = `${(await headers()).get("origin")}/auth/callback`;

  if (intent === "forgot") {
    const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${callback}?next=/reset` });
    redirect(error?.status === 429 ? "/login?m=wait" : error ? "/login?m=mailfail" : "/login?m=resetsent");
  }
  if (intent === "resend") {
    const { error } = await db.auth.resend({ type: "signup", email, options: { emailRedirectTo: callback } });
    redirect(error?.status === 429 ? "/login?m=wait" : error ? "/login?m=mailfail" : "/login?m=check");
  }
  if (password.length < 8) redirect("/login?m=short");
  if (intent === "signup") {
    if (form.get("adult") !== "on") redirect("/login?m=age");
    const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: callback } });
    if (error) redirect(error.status === 429 ? "/login?m=wait" : "/login?m=signupfail");
    redirect(data.session ? "/vision" : "/login?m=check");
  }
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect(error.code === "email_not_confirmed" ? "/login?m=unconfirmed" : error.status === 429 ? "/login?m=wait" : "/login?m=loginfail");
  redirect("/vision");
}
