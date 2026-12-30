import { NextResponse, type NextRequest } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  // Only known destinations, so the link cannot send people elsewhere.
  const next = request.nextUrl.searchParams.get("next") === "/reset" ? "/reset" : "/vision";
  const db = await getSupabase();
  const ok = !!code && !!db && !(await db.auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? next : "/login?m=linkfail", request.url));
}
