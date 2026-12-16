import Link from "next/link";
import { db } from "@/lib/supabase";
import { when } from "@/lib/labels";

export const dynamic = "force-dynamic";

const TOURNAMENTS = [
  ["Tratijja", "Our flagship offline Asian Parliamentary tournament."],
  ["East India Pre-Worlds", "An online British Parliamentary tournament to warm up for Worlds."],
  ["Zounder's Cup", "Our annual debating and oratory contest."],
];

export default async function Landing() {
  const supabase = await db();
  const { data: events } = await supabase.from("kronicle_events").select("*")
    .eq("is_public", true).gte("starts_at", new Date().toISOString()).order("starts_at").limit(3);

  return (
    <main className="overflow-x-clip">
      <header className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
        <span className="font-display text-2xl font-black italic">Kronicle</span>
        <Link href="/login" className="btn">Sign in</Link>
      </header>

      <section className="flex min-h-[82svh] flex-col justify-center px-5 py-10 md:px-16">
        <p className="label">KIIT&apos;s literary and debating society</p>
        <h1 className="font-display text-[19vw] font-black leading-[0.86] tracking-tighter md:text-[11rem]">
          Speak.<br /><span className="italic text-red">Clash.</span><br />Persuade.
        </h1>
        <p className="mt-6 max-w-md text-lg">Where speaking well turns into thinking under pressure. Train, compete and keep the record of every break.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/login" className="btn">Join with KIIT mail</Link>
          <Link href="/events" className="btn btn-light">Events</Link>
        </div>
      </section>

      <div className="border-y-2 border-ink bg-ink py-3 text-paper">
        <div className="marquee font-display text-2xl italic" aria-hidden>
          {[0, 1].map((i) => <span key={i} className="whitespace-nowrap pr-8">Point of information · Hear, hear · Opening Government · Closing Opposition · Reply speech · Break night · </span>)}
        </div>
      </div>

      <section className="space-y-6 px-5 py-16 md:px-16">
        <h2 className="reveal h1">The floor is ours</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {TOURNAMENTS.map(([name, text], i) => (
            <article key={name} className="reveal card">
              <p className="font-display text-5xl font-black text-red">0{i + 1}</p>
              <h3 className="h2 mt-3">{name}</h3>
              <p className="mt-2">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {!!events?.length && (
        <section className="space-y-4 px-5 pb-16 md:px-16">
          <h2 className="reveal h1">Coming up</h2>
          {events.map((e) => (
            <article key={e.id} className="reveal card">
              <p className="label text-red">{when(e.starts_at)}</p>
              <h3 className="h2">{e.title}</h3>
              {e.location && <p>{e.location}</p>}
            </article>
          ))}
        </section>
      )}

      <footer className="border-t-2 border-ink bg-ink px-5 py-12 text-paper md:px-16">
        <p className="font-display text-4xl font-black italic">Your turn to speak.</p>
        <Link href="/login" className="btn mt-5 !border-paper">Sign in with Google</Link>
      </footer>
    </main>
  );
}
