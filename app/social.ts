"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { me } from "@/lib/me";

const uuid = /^[0-9a-f-]{36}$/i;

export async function act(form: FormData) {
  const { db, id } = await me();
  const other = String(form.get("other"));
  const kind = String(form.get("kind"));
  if (!uuid.test(other)) redirect("/people");
  let error;
  if (kind === "connect") ({ error } = await db.from("connections").insert({ requester: id, addressee: other }));
  if (kind === "accept") ({ error } = await db.from("connections").update({ status: "accepted" }).eq("requester", other).eq("addressee", id));
  if (kind === "remove") ({ error } = await db.from("connections").delete().or(`and(requester.eq.${id},addressee.eq.${other}),and(requester.eq.${other},addressee.eq.${id})`));
  if (kind === "block") ({ error } = await db.from("blocks").insert({ blocker: id, blocked: other }));
  if (kind === "report") ({ error } = await db.from("reports").insert({ reporter: id, reported: other, reason: String(form.get("reason")).slice(0, 500) }));
  if (kind === "send") ({ error } = await db.from("messages").insert({ sender: id, recipient: other, body: String(form.get("body")).slice(0, 2000) }));
  revalidatePath("/", "layout");
  if (error) redirect(kind === "connect" ? "/people?m=fail" : "/messages?m=fail");
  if (kind === "block") redirect("/messages");
  if (kind === "report") redirect("/messages?m=reported");
}
