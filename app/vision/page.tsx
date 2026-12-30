import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { saveVision, signOut } from "./actions";

export default async function Vision({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const supabase = await getSupabase();
  if (!supabase) redirect("/login?m=setup");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("visions").select().eq("user_id", user.id).maybeSingle();
  const { m } = await searchParams;
  return (
    <div className="studio">
      <header>
        <h1 className="text-5xl">My Vision</h1>
        <p className="lead">Your dream comes first. Everything else can be added later.</p>
        <form action={signOut}><button className="quiet">Sign out</button></form>
        <a className="underline" href="/reset">Change password</a>
      </header>
      <div className="panel">
      {m && <p role="status">{m === "saved" ? "Saved." : "Could not save. Check that the database script has run."}</p>}
      <form action={saveVision} className="grid gap-4">
        <label>Name<input name="display_name" maxLength={60} required defaultValue={data?.display_name} /></label>
        <label>What is something you dream of doing?<textarea className="serif" name="dream" rows={5} maxLength={1000} required defaultValue={data?.dream} /></label>
        <label>What are you passionate about?<input name="interests" maxLength={500} defaultValue={data?.interests} /></label>
        <label>What are you learning?<input name="learning" maxLength={500} defaultValue={data?.learning} /></label>
        <label>Who can see this?
          <select name="visibility" defaultValue={data?.visibility ?? "private"}>
            <option value="private">Only me</option>
            <option value="members">Signed-in members</option>
            <option value="public">Everyone, including guests</option>
          </select>
        </label>
        <button className="btn">Save my vision</button>
      </form>
      </div>
    </div>
  );
}
