import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./supabase";

type Me = { email: string | null; allowed: boolean; is_admin: boolean; status: "pending" | "approved" | "rejected" | null };

export const getMe = cache(async () => {
  const supabase = await db();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.rpc("kronicle_me");
  if (error) throw new Error(error.message);
  return { ...(data as Me), id: user.id, name: (user.user_metadata.full_name as string) ?? "" };
});

export async function requireUser() {
  const me = await getMe();
  if (!me) redirect("/login");
  if (!me.allowed) redirect("/login?error=domain");
  return me;
}
export async function requireMember() {
  const me = await requireUser();
  if (!me.status) redirect("/join");
  if (me.status !== "approved") redirect("/pending");
  return me;
}
export async function requireAdmin() {
  const me = await requireMember();
  if (!me.is_admin) redirect("/home");
  return me;
}
