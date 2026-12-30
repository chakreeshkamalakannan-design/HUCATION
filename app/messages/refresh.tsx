"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const refresh = () => { if (!document.hidden) router.refresh(); };
    let stopped = false;
    const channel = db.channel("inbox").on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, refresh);
    // Sign the socket in first, so row level security decides what arrives.
    db.realtime.setAuth().then(() => { if (!stopped) channel.subscribe(); });
    // Backup, and how new connection requests show up.
    const timer = setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      db.removeChannel(channel);
    };
  }, [router]);
  return null;
}
