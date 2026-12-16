import Link from "next/link";
import { db } from "@/lib/supabase";
import { day } from "@/lib/labels";
import { requireMember } from "@/lib/auth";

export default async function Home() {
  const me = await requireMember();
  const supabase = await db();
  const { data } = await supabase.from("kronicle_announcements").select("*").order("created_at", { ascending: false }).limit(20);
  return (
    <>
      <h1 className="h1">The noticeboard</h1>
      <div className="flex gap-3">
        <Link href="/xp" className="btn">Claim XP</Link>
        <Link href="/events" className="btn btn-light">Events</Link>
        {me.is_admin && <Link href="/admin" className="btn btn-light">Admin</Link>}
      </div>
      {!data?.length && <p className="card">No announcements yet.</p>}
      {data?.map((a) => (
        <article key={a.id} className="card">
          <p className="label text-red">{day(a.created_at)}</p>
          <h2 className="h2">{a.title}</h2>
          <p className="whitespace-pre-wrap">{a.body}</p>
        </article>
      ))}
    </>
  );
}
