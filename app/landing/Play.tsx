"use client";
import { useEffect, useRef, useState } from "react";

const MOTIONS = [
  "This house would ban the use of AI in college assessments.",
  "This house would make attendance optional in all universities.",
  "This house believes that hustle culture has done more harm than good.",
  "This house would abolish placement-based college rankings.",
  "This house regrets the rise of the influencer as a political voice.",
  "This house would give every citizen under 25 a double vote on climate policy.",
  "This house prefers a world without social media like counts.",
  "This house would nationalise all coaching institutes.",
  "This house believes cricket has been bad for Indian sport.",
  "This house would let juries decide college disciplinary cases.",
  "This house regrets the glorification of the drop-out founder.",
  "This house would pay students for good grades.",
  "This house believes that satire should never be legally restricted.",
  "This house would make a year of rural service compulsory for all graduates.",
  "This house opposes the narrative that everyone should follow their passion.",
  "This house would impose a steep tax on inherited wealth.",
];
const SIDES = ["Opening Government", "Opening Opposition", "Closing Government", "Closing Opposition"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

export function Roulette() {
  const [motion, setMotion] = useState("Pull the lever. Get a motion. Defend it.");
  const [side, setSide] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    setStreak(Number(localStorage.getItem("kro-streak") ?? 0));
    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (left === null) return;
    if (left === 0) {
      navigator.vibrate?.([200, 100, 200]);
      const next = Number(localStorage.getItem("kro-streak") ?? 0) + 1;
      localStorage.setItem("kro-streak", String(next));
      setStreak(next);
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  function spin() {
    setSpinning(true); setLeft(null); setSide("");
    timers.current.forEach(clearTimeout);
    timers.current = [];
    let at = 0;
    for (let i = 0; i < 18; i++) {
      at += 40 + i * 9;
      timers.current.push(window.setTimeout(() => {
        setMotion(pick(MOTIONS));
        if (i === 17) { setSide(pick(SIDES)); setSpinning(false); navigator.vibrate?.(40); }
      }, at));
    }
  }

  const clock = left === null ? "" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <section className="px-5 py-20 md:px-16">
      <h2 className="reveal stamp text-4xl">Cross-examination</h2>
      <p className="mt-4 max-w-md">A practice motion, a side you did not choose, and a clock.</p>
      <div className="card mx-auto mt-10 max-w-2xl text-center" aria-live="polite">
        <p className="label text-red">{side ? `You are ${side}` : "Motion roulette"}</p>
        <p className={`h2 flex min-h-32 items-center justify-center ${spinning ? "blur-[1.5px]" : "slam-soft"}`}>{motion}</p>
        {left !== null && <p className={`font-display text-7xl ${left <= 10 ? "animate-pulse text-red" : ""}`}>{left === 0 ? "Time!" : clock}</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <button className="btn" onClick={spin} disabled={spinning}>{side ? "Spin again" : "Spin"}</button>
          {side && <button className="btn btn-light" onClick={() => setLeft(60)}>60-second rant</button>}
          {side && <button className="btn btn-light" onClick={() => setLeft(420)}>7-minute speech</button>}
        </div>
        {streak > 0 && <p className="mt-4 text-sm">Speeches survived on this phone: {streak}</p>}
      </div>
    </section>
  );
}

const QUESTIONS = [
  { q: "A round starts. You want to…", a: [["Set the terms", "pm"], ["Tear theirs down", "lo"], ["Find what everyone missed", "ext"], ["Tie it all together", "whip"]] },
  { q: "Your prep notes are…", a: [["A clean framework", "pm"], ["A list of traps", "lo"], ["One wild example", "ext"], ["Arrows. So many arrows", "whip"]] },
  { q: "They offer a point of information. You…", a: [["Take it, calmly", "pm"], ["Offer one back, immediately", "lo"], ["Turn it into a new argument", "ext"], ["Save it for the summary", "whip"]] },
];
const ROLES: Record<string, [string, string]> = {
  pm: ["The Prime Minister", "You build the house everyone else has to argue in."],
  lo: ["The Leader of Opposition", "Nothing gets past you. Nothing."],
  ext: ["The Extension Speaker", "Just when the round feels over, you open a new door."],
  whip: ["The Whip", "You turn four speeches of chaos into one clear verdict."],
};

export function Quiz() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const done = answers.length === QUESTIONS.length;
  const winner = done ? [...answers].sort((a, b) => answers.filter((x) => x === b).length - answers.filter((x) => x === a).length)[0] : "";

  async function share() {
    const data = { text: `I am ${ROLES[winner][0]}. Which speaker are you?`, url: location.origin };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(`${data.text} ${data.url}`);
      setCopied(true);
    } catch {}
  }

  return (
    <section className="bg-indigo px-5 py-20 text-note md:px-16">
      <h2 className="reveal font-display text-5xl uppercase">Which speaker are you?</h2>
      <div key={answers.length} className="card slam-soft mx-auto mt-10 max-w-xl text-ink">
        {done ? (
          <div className="text-center">
            <span className="stamp slam text-3xl">{ROLES[winner][0]}</span>
            <p className="mt-5">{ROLES[winner][1]}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <button className="btn" onClick={share}>{copied ? "Copied" : "Share"}</button>
              <button className="btn btn-light" onClick={() => { setAnswers([]); setCopied(false); }}>Retake</button>
            </div>
          </div>
        ) : (
          <>
            <p className="label text-red">Question {answers.length + 1} of {QUESTIONS.length}</p>
            <p className="h2">{QUESTIONS[answers.length].q}</p>
            <div className="mt-4 grid gap-3">
              {QUESTIONS[answers.length].a.map(([label, key]) => (
                <button key={label} onClick={() => setAnswers([...answers, key])} className="min-h-12 border-2 border-ink bg-note px-3 text-left transition hover:translate-x-2 hover:bg-mustard">{label}</button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

const SECRETS = ["per virtutem veritas", "break night", "3 a.m. prep", "point of information", "hear, hear", "one more round", "the whip saw it coming", "no first years harmed"];

export function Flashlight() {
  const box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty("--x", `${e.clientX - r.left}px`);
    box.current!.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <section className="bg-black text-note">
      <div ref={box} onPointerMove={move} onPointerDown={move} className="relative flex min-h-[80svh] touch-pan-y flex-col items-center justify-center overflow-hidden px-5 [--x:50%] [--y:40%]">
        <p className="label relative z-10 text-mustard">Lights out. Drag your finger to search.</p>
        <div className="flashlight absolute inset-0 grid grid-cols-2 content-around justify-items-center gap-4 p-6 pt-24 text-center md:grid-cols-4" aria-hidden>
          {SECRETS.map((s, i) => <span key={s} className="font-display text-2xl uppercase md:text-4xl" style={{ rotate: `${(i % 2 ? 1 : -1) * (4 + i)}deg` }}>{s}</span>)}
        </div>
      </div>
    </section>
  );
}

export function CaseProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => setP(Math.round((scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100));
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50" aria-hidden>
      <div className="h-1 origin-left bg-mustard" style={{ transform: `scaleX(${p / 100})` }} />
      <p className={`ml-auto mr-2 mt-1 w-fit bg-ink px-2 text-[11px] uppercase tracking-widest text-note ${p > 2 ? "" : "opacity-0"}`}>{p >= 99 ? "Case closed" : `Case ${p}% solved`}</p>
    </div>
  );
}
