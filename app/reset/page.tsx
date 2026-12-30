import { redirect } from "next/navigation";
import { me } from "@/lib/me";

async function save(form: FormData) {
  "use server";
  const { db } = await me();
  const password = String(form.get("password") ?? "");
  if (password.length < 8 || password !== form.get("again")) redirect("/reset?m=match");
  const { error } = await db.auth.updateUser({ password });
  redirect(error ? "/reset?m=fail" : "/reset?m=done");
}

export default async function Reset({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await me();
  const { m } = await searchParams;
  return (
    <form action={save} className="panel narrow">
      <h1 className="text-4xl">New password</h1>
      {m && <p role="status">{m === "done" ? "Password changed." : m === "match" ? "Use 8 or more characters and type it the same twice." : "Could not change it. Choose a different password, or request a new reset link."}</p>}
      <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
      <label>Type it again<input name="again" type="password" autoComplete="new-password" minLength={8} required /></label>
      <button className="btn">Change password</button>
    </form>
  );
}
