import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/supabase";
import { when } from "@/lib/labels";

export const dynamic = "force-dynamic";

const INSTAGRAM = "https://www.instagram.com/kronicle_official/";
const TICKER = "Objection · Point of information · Hear, hear · Break night · Motion is live · ";

function Tape({ reverse, tilt }: { reverse?: boolean; tilt: string }) {
  return (
    <div className={`tape -mx-4 overflow-hidden py-2 text-xl uppercase ${tilt}`} aria-hidden>
      <div className={`marquee ${reverse ? "reverse" : ""}`}>
        {[0, 1].map((i) => <span key={i} className="whitespace-nowrap">{TICKER.repeat(2)}</span>)}
      </div>
    </div>
  );
}

export default async function Landing() {
  const supabase = await db();
  const { data: events } = await supabase.from("kronicle_events").select("*")
    .eq("is_public", true).gte("starts_at", new Date().toISOString()).order("starts_at").limit(3);

  return (
    <main className="overflow-x-clip">
      <header className="flex items-center justify-between gap-3 border-b-2 border-dashed border-ink/50 px-4 py-2">
        <Image src="/logo.jpg" alt="Kronicle" width={56} height={56} className="rounded-full" priority />
        <p className="hidden text-xs uppercase tracking-widest sm:block">Case no. KRO // DEB // SOC</p>
        <Link href="/login" className="btn">Sign in</Link>
      </header>

      <section className="relative px-4 pb-20 pt-10 md:px-16">
        <svg className="string pointer-events-none absolute inset-0 h-full w-full opacity-30 md:opacity-80" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path pathLength={1} vectorEffect="non-scaling-stroke" d="M8 6 L82 30 L18 62 L90 78 L40 96" />
        </svg>
        <div className="relative grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="inline-block bg-ink px-2 py-1 text-xs uppercase tracking-widest text-paper">Literary and Debating Society</p>
            <h1 className="mt-4 font-display uppercase leading-[0.92] text-red">
              <span className="slam block text-[17vw] md:text-8xl">Speak.</span>
              <span className="slam block text-[17vw] text-ink [animation-delay:.25s] md:text-8xl">Clash.</span>
              <span className="slam block text-[13.5vw] [animation-delay:.5s] md:text-8xl">Convince.</span>
            </h1>
            <p className="mt-6 max-w-md bg-note p-3 text-lg shadow-md">The evidence is in: chaotic motions, late-night prep and arguments nobody saw coming.</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link href="/login" className="btn">Join the case</Link>
              <Link href="/events" className="btn btn-light">Events</Link>
            </div>
          </div>
          <div className="relative mx-auto w-[min(78vw,360px)]">
            <span className="pin -top-2 left-1/2" />
            <div className="photo swing">
              <Image src="/logo.jpg" alt="Kronicle logo: per virtutem veritas" width={720} height={720} priority />
              <p className="pt-3 text-center">Exhibit A: per virtutem veritas</p>
            </div>
            <span className="stamp slam absolute -bottom-6 -left-4 bg-paper text-2xl [animation-delay:.9s]">Truth wanted</span>
          </div>
        </div>
      </section>

      <Tape tilt="-rotate-2" />
      <Tape tilt="rotate-2" reverse />

      <section className="space-y-10 px-5 py-20 md:px-16">
        <h2 className="reveal stamp text-4xl">The case files</h2>
        <div className="grid gap-10 md:grid-cols-2">
          <article className="reveal card -rotate-1">
            <p className="label text-red">File 01 · Flagship</p>
            <h3 className="font-display text-5xl uppercase text-red">Pratijja</h3>
            <p className="mt-2">Where words become weapons and minds make history. Our flagship debate tournament, 21 editions strong.</p>
            <p className="mt-3 border-t border-dashed border-ink/50 pt-2 text-sm">Last seen: v21, 21 and 22 March 2026, KSAC, Campus 13</p>
          </article>
          <article className="reveal card rotate-1 !bg-ink text-note">
            <p className="label text-mustard">File 02 · Oratory</p>
            <h3 className="font-serif-face text-5xl font-black italic text-mustard">Founder&apos;s Cup</h3>
            <p className="mt-2">Two days of rhetoric, repartee and interactive discourse. Grab the mic and leave a lasting impression.</p>
          </article>
          <article className="reveal relative rotate-1 overflow-hidden border-[10px] border-double border-indigo bg-note p-6 text-indigo shadow-xl">
            <svg viewBox="0 0 100 100" className="spin absolute -right-10 -top-10 h-44 w-44 opacity-25" aria-hidden>
              <g stroke="currentColor" strokeWidth="2.5" fill="none">
                <circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="36" /><circle cx="50" cy="50" r="9" />
                {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="4" x2="50" y2="41" transform={`rotate(${i * 30} 50 50)`} />)}
              </g>
            </svg>
            <p className="label">File 03 · Pre-Worlds</p>
            <h3 className="font-serif-face text-4xl font-black uppercase">East India<br />Pre-Worlds</h3>
            <p className="mt-2 text-ink">The warm-up before Worlds, with adjudicators and debaters from across the circuit.</p>
          </article>
          <article className="reveal card -rotate-2 !bg-mustard">
            <p className="label">File 04</p>
            <h3 className="font-display text-6xl uppercase">Vivaad</h3>
            <p className="mt-2">Four editions in, and still picking fights.</p>
          </article>
        </div>
      </section>

      <section className="tape !border-none px-5 py-16 md:px-16">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="font-display text-[11vw] uppercase leading-none md:text-7xl">Achievements 2026</p>
          <p className="mt-5 text-lg">A year of quiet milestones and loud results: more breaks than ever before, across national and international tournaments.</p>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn mt-7 !border-note !outline-note">See the evidence on Instagram</a>
        </div>
      </section>

      {!!events?.length && (
        <section className="space-y-8 px-5 py-16 md:px-16">
          <h2 className="reveal stamp text-4xl">Next hearing</h2>
          {events.map((e) => (
            <article key={e.id} className="reveal card">
              <p className="label text-red">{when(e.starts_at)}</p>
              <h3 className="h2">{e.title}</h3>
              {e.location && <p>{e.location}</p>}
            </article>
          ))}
        </section>
      )}

      <footer className="bg-ink px-5 py-14 text-center text-note">
        <Image src="/logo.jpg" alt="" width={96} height={96} className="mx-auto rounded-full" />
        <p className="mt-5 font-display text-4xl uppercase">Your turn to testify</p>
        <Link href="/login" className="btn mt-6">Sign in with Google</Link>
        <p className="mt-6"><a href={INSTAGRAM} target="_blank" rel="noreferrer" className="underline">@kronicle_official</a></p>
      </footer>
    </main>
  );
}
