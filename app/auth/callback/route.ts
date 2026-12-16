import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}/login?error=auth`);
  const supabase = await db();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/login?error=auth`);
  const { data } = await supabase.rpc("kronicle_me");
  if (!data?.allowed) {
    await supabase.auth.signOut({ scope: "local" });
    return NextResponse.redirect(`${origin}/login?error=domain`);
  }
  return NextResponse.redirect(`${origin}/home`);
}
