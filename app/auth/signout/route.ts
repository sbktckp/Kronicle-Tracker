import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function POST(request: Request) {
  const supabase = await db();
  await supabase.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/", request.url), 303);
}
