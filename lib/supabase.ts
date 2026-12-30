import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Returns null until .env.local is filled in. */
export async function getSupabase() {
  const store = await cookies();
  if (!url || !key) return null;
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // Server Components cannot set cookies; proxy.ts refreshes them.
        try { list.forEach((c) => store.set(c.name, c.value, c.options)); } catch {}
      },
    },
  });
}
