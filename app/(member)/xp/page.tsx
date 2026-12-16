import { db } from "@/lib/supabase";
import { requireMember } from "@/lib/auth";
import { CATEGORIES, resultLabel } from "@/lib/labels";
import ClaimForm from "./form";

export default async function Xp() {
  const me = await requireMember();
  const supabase = await db();
  const { data } = await supabase.from("kronicle_xp_claims").select("*").eq("user_id", me.id).order("created_at", { ascending: false });
  return (
    <>
      <h1 className="h1">Claim XP</h1>
      <ClaimForm userId={me.id} />
      <h2 className="h2">Your claims</h2>
      {!data?.length && <p className="card">Nothing submitted yet.</p>}
      {data?.map((c) => (
        <article key={c.id} className="card">
          <p className="label text-red">{c.status}{c.status === "approved" ? ` · +${c.points} XP` : ""}</p>
          <h3 className="h2">{c.tournament}</h3>
          <p>{CATEGORIES[c.category]} · {resultLabel(c.result)}</p>
          {c.review_note && <p className="italic">Admin: {c.review_note}</p>}
        </article>
      ))}
    </>
  );
}
