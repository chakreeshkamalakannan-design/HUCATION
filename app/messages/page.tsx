import Link from "next/link";
import { me } from "@/lib/me";
import { act } from "../social";
import Refresh from "./refresh";

export default async function Messages({ searchParams }: { searchParams: Promise<{ with?: string; m?: string }> }) {
  const { db, id } = await me();
  const { with: other, m } = await searchParams;
  const [{ data: links }, { data: people }] = await Promise.all([db.from("connections").select(), db.from("visions").select("user_id, display_name")]);
  const rows = (links ?? []).map((l) => {
    const uid: string = l.requester === id ? l.addressee : l.requester;
    return { uid, status: l.status, incoming: l.addressee === id, name: people?.find((p) => p.user_id === uid)?.display_name ?? "A member" };
  });
  const open = rows.find((r) => r.uid === other && r.status === "accepted");
  const { data: msgs } = open
    ? await db.from("messages").select().or(`sender.eq.${open.uid},recipient.eq.${open.uid}`).order("id", { ascending: false }).limit(100)
    : { data: null };
  const hidden = (uid: string) => <input type="hidden" name="other" value={uid} />;
  return (
    <div className="page chat">
      <Refresh />
      <aside className="grid content-start gap-3">
        <h1 className="text-3xl">Messages</h1>
        {m && <p role="status">{m === "reported" ? "Report sent." : "That did not work. Try again."}</p>}
        {!rows.length && <p className="hint">No connections yet. <Link className="underline" href="/people">Discover people</Link>.</p>}
        {rows.map((r) => r.status === "accepted" ? (
          <Link key={r.uid} className="quiet" href={`/messages?with=${r.uid}`}>{r.name}</Link>
        ) : (
          <form action={act} key={r.uid} className="panel">
            {hidden(r.uid)}
            <p>{r.name}: {r.incoming ? "wants to connect" : "request sent"}</p>
            {r.incoming && <button className="btn" name="kind" value="accept">Accept</button>}
            <button className="quiet" name="kind" value="remove">{r.incoming ? "Decline" : "Cancel"}</button>
          </form>
        ))}
      </aside>
      {open ? (
        <section className="panel">
          <h2 className="text-2xl">{open.name}</h2>
          <div className="thread">
            {msgs?.map((x) => <p key={x.id} className={x.sender === id ? "bubble own" : "bubble"}>{x.body}</p>)}
          </div>
          <form action={act} className="flex gap-2">
            {hidden(open.uid)}
            <input name="body" required maxLength={2000} autoComplete="off" aria-label="Message" />
            <button className="btn" name="kind" value="send">Send</button>
          </form>
          <details>
            <summary>Safety options</summary>
            <form action={act} className="grid gap-2 pt-3">
              {hidden(open.uid)}
              <input name="reason" maxLength={500} placeholder="Reason for report" aria-label="Reason for report" />
              <button className="quiet" name="kind" value="report">Report</button>
              <button className="quiet" name="kind" value="remove">Disconnect</button>
              <button className="quiet" name="kind" value="block">Block</button>
            </form>
          </details>
        </section>
      ) : <p className="hint">Choose a connection to start talking.</p>}
    </div>
  );
}
