import Link from "next/link";
import { db } from "@/lib/supabase";
import { when } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function Events() {
  const supabase = await db();
  const { data: events } = await supabase.from("kronicle_events").select("*").order("starts_at", { ascending: false }).limit(100);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-5">
      <Link href="/" className="underline">← Kronicle</Link>
      <h1 className="h1">Events</h1>
      {!events?.length && <p className="card">No events announced yet.</p>}
      {events?.map((e) => (
        <article key={e.id} className="card">
          <p className="label text-red">{when(e.starts_at)}</p>
          <h2 className="h2">{e.title}</h2>
          {e.location && <p>{e.location}</p>}
          {e.link && <a href={e.link} target="_blank" rel="noreferrer" className="underline">Details</a>}
        </article>
      ))}
    </main>
  );
}
