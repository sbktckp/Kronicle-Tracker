"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";
import { requireUser } from "@/lib/auth";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const check = ({ error }: { error: { message: string } | null }) => { if (error) throw new Error(error.message); };

export async function register(_: string, f: FormData) {
  const domains = f.getAll("domains").map(String);
  if (domains.length < 1 || domains.length > 2) return "Pick one or two domains.";
  const me = await requireUser();
  const roll = /^(\d+)@kiit\.ac\.in$/.exec(me.email ?? "")?.[1] ?? text(f, "roll");
  const supabase = await db();
  const { error } = await supabase.rpc("kronicle_register", {
    p_full_name: text(f, "full_name"), p_roll: roll, p_year: Number(text(f, "year")),
    p_branch: text(f, "branch"), p_phone: text(f, "phone"), p_domains: domains,
  });
  if (error) return "Could not save. Check each field and try again.";
  redirect("/home");
}

// Database policies reject everything below for anyone who is not an admin.
export async function reviewMember(f: FormData) {
  const supabase = await db();
  check(await supabase.from("kronicle_profiles").update({ status: text(f, "status") }).eq("id", text(f, "id")));
  revalidatePath("/admin");
}
export async function reviewClaim(f: FormData) {
  const supabase = await db();
  check(await supabase.from("kronicle_xp_claims")
    .update({ status: text(f, "status"), review_note: text(f, "note") || null }).eq("id", text(f, "id")));
  revalidatePath("/admin");
}
export async function addAnnouncement(f: FormData) {
  const supabase = await db();
  check(await supabase.from("kronicle_announcements").insert({ title: text(f, "title"), body: text(f, "body") }));
  revalidatePath("/home");
}
export async function addEvent(f: FormData) {
  const supabase = await db();
  check(await supabase.from("kronicle_events").insert({
    title: text(f, "title"), starts_at: `${text(f, "starts_at")}:00+05:30`,
    location: text(f, "location") || null, link: text(f, "link") || null,
  }));
  revalidatePath("/events");
}
