"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const SHOUTS = ["Objection!", "Point of info!", "Hear, hear!", "Shame!", "Order!"];

export function Objection() {
  const [hit, setHit] = useState(0);
  const [past, setPast] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    const on = () => setPast(scrollY > innerHeight * 4.5);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); clearTimeout(timer.current); };
  }, []);

  function slam() {
    setHit((n) => n + 1);
    navigator.vibrate?.([60, 30, 90]);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHit(0), 800);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.querySelector("main")?.animate(
        [0, -12, 10, -7, 5, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 380 });
    try {
      // A short synthesised gavel knock, so there is no audio file to load.
      const ctx = (audio.current ??= new AudioContext());
      const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch {}
  }

  return (
    <>
      {hit > 0 && (
        <div key={hit} className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center" aria-live="assertive">
          <span className="stamp slam bg-note text-5xl shadow-2xl md:text-8xl">{SHOUTS[(hit - 1) % SHOUTS.length]}</span>
        </div>
      )}
      <div className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 flex items-center justify-end gap-3 pointer-events-none">
        {past && <Link href="/login" className="btn slam-soft pointer-events-auto flex-1 md:flex-none">Join the case</Link>}
        <button onClick={slam} aria-label="Shout an objection" className="wobble pointer-events-auto size-16 shrink-0 rounded-full border-4 border-note bg-red font-display text-3xl text-note shadow-xl active:scale-90">!</button>
      </div>
    </>
  );
}

const STAGES = ["Break", "Octos", "Quarters", "Semis", "Final", "Champion"];
const POINTS = { Novice: [5, 8, 12, 18, 25, 40], Open: [8, 12, 18, 25, 35, 55] };

const TAKING_PART = [["Internal mock", 2], ["Cross mock", 3], ["Competition", 8], ["Kronicle competition", 10]] as const;

export function Climb() {
  const [category, setCategory] = useState<keyof typeof POINTS>("Novice");
  const [stage, setStage] = useState(0);
  const xp = POINTS[category][stage];
  return (
    <section className="px-5 py-20 md:px-16">
      <h2 className="reveal stamp text-4xl">What is a break worth?</h2>
      <p className="mt-4 max-w-md">Every result goes on your file. Tap a stage and watch the XP climb.</p>
      <div className="card mx-auto mt-10 max-w-2xl">
        <div className="flex justify-center gap-4">
          {(Object.keys(POINTS) as (keyof typeof POINTS)[]).map((c) => (
            <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)} className={`btn ${c === category ? "" : "btn-light"}`}>{c}</button>
          ))}
        </div>
        <p key={xp} className="slam-soft my-5 text-center font-display text-8xl text-red">+{xp}<span className="text-3xl"> XP</span></p>
        <div className="grid grid-cols-6 items-end gap-1.5" role="group" aria-label="Stage reached">
          {STAGES.map((name, i) => (
            <button key={name} aria-pressed={i === stage} onClick={() => setStage(i)} className="flex flex-col items-center gap-1">
              <span className={`w-full border-2 border-ink transition-all duration-300 ${i <= stage ? "bg-red" : "bg-paper"}`} style={{ height: 24 + POINTS[category][i] * 2.4 }} />
              <span className="text-[10px] uppercase md:text-sm">{name}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm">Breaking as an adjudicator earns 15 XP.</p>
        <div className="mt-5 border-t-2 border-dashed border-ink/50 pt-4">
          <p className="label text-center text-red">Showing up counts too</p>
          <div className="grid grid-cols-2 gap-3 text-center md:grid-cols-4">
            {TAKING_PART.map(([name, points]) => <div key={name} className="border-2 border-ink p-2"><p className="font-display text-3xl text-red">+{points}</p><p className="text-xs uppercase">{name}</p></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ["Sign in", "Use your college Google account."],
  ["Open your file", "Add your details and pick one or two domains."],
  ["Get cleared", "An admin approves your request."],
  ["Build the record", "Claim XP for taking part and for breaking, then climb the leaderboard."],
];

export function Trail() {
  return (
    <section className="bg-ink px-5 py-20 text-note md:px-16">
      <h2 className="reveal font-display text-5xl uppercase text-mustard">How to join the case</h2>
      <ol className="relative mx-auto mt-12 max-w-xl space-y-10 border-l-4 border-dashed border-red pl-8">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="reveal relative">
            <span className="absolute -left-[54px] flex size-11 items-center justify-center rounded-full border-4 border-ink bg-red font-display text-xl">{i + 1}</span>
            <h3 className="h2 text-mustard">{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Intro() {
  return (
    <div className="intro pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-ink" aria-hidden>
      <img src="/logo.jpg" alt="" width={150} height={150} className="slam rounded-full" />
      <span className="stamp slam bg-note text-3xl [animation-delay:.35s]">Case opened</span>
    </div>
  );
}
