import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { act } from "../social";

const list = (s = "") => s.toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);

export default async function People({ searchParams }: { searchParams: Promise<{ q?: string; m?: string }> }) {
  const db = await getSupabase();
  if (!db) redirect("/login?m=setup");
  const id = (await db.auth.getUser()).data.user?.id;
  const { q = "", m } = await searchParams;
  const [{ data: all }, { data: links }] = await Promise.all([
    id
      ? db.from("visions").select().or(`visibility.in.(members,public),user_id.eq.${id}`).limit(200)
      : db.from("visions").select().eq("visibility", "public").limit(200),
    id ? db.from("connections").select() : Promise.resolve({ data: [] }),
  ]);
  const mine = all?.find((v) => v.user_id === id);
  const people = (all ?? []).filter((v) => v.user_id !== id && v.visibility !== "private" &&
    `${v.display_name} ${v.dream} ${v.interests} ${v.learning}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="page">
      <h1 className="text-4xl">Discover people</h1>
      <form><input name="q" defaultValue={q} placeholder="Search a dream, interest, skill or name" aria-label="Search people" /></form>
      {!id && <p className="hint">You are browsing as a guest. <Link className="underline" href="/login">Sign in</Link> to connect and message.</p>}
      {id && (!mine || mine.visibility === "private") && <p className="hint">To connect, first <Link className="underline" href="/vision">share your vision</Link>.</p>}
      {m && <p role="status">Could not send that request.</p>}
      {!people.length && <p className="hint">No one to show yet.</p>}
      <div className="cards">
        {people.map((p) => {
          const link = links?.find((l) => l.requester === p.user_id || l.addressee === p.user_id);
          const shared = list(mine?.interests).filter((x) => list(p.interests).includes(x));
          return (
            <article className="panel" key={p.user_id}>
              <h2 className="text-2xl">{p.display_name}</h2>
              <p className="serif text-lg">{p.dream}</p>
              {p.interests && <p className="hint">Interests: {p.interests}</p>}
              {p.learning && <p className="hint">Learning: {p.learning}</p>}
              {shared.length > 0 && <p style={{ color: "var(--them)" }}>You both list: {shared.join(", ")}</p>}
              {!id ? (
                <Link className="quiet" href="/login">Sign in to connect</Link>
              ) : !link ? (
                <form action={act}><input type="hidden" name="other" value={p.user_id} /><button className="btn" name="kind" value="connect">Connect</button></form>
              ) : <Link className="quiet" href="/messages">{link.status === "accepted" ? "Message" : "Request pending"}</Link>}
            </article>
          );
        })}
      </div>
    </div>
  );
}
