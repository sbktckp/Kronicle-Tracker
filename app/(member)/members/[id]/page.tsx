import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import { CATEGORIES, DOMAINS, PARTICIPATION, RESULTS, day, resultLabel } from "@/lib/labels";

type Item = { id: string; tournament: string; event_date: string; role: string; category: string; result: string; teammates: string | null; points: number };

export default async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await db();
  const [{ data: p }, { data: history }, { data: scores }] = await Promise.all([
    supabase.from("kronicle_profiles").select("*").eq("id", id).eq("status", "approved").maybeSingle(),
    supabase.rpc("kronicle_achievements", { p_user: id }),
    supabase.from("kronicle_mock_scores").select("score").eq("debater_id", id).eq("status", "approved"),
  ]);
  if (!p) notFound();
  const list = (history ?? []) as Item[];
  const count = (category: string, result: string) => list.filter((a) => a.category === category && a.result === result).length;
  const average = scores?.length ? (scores.reduce((s, x) => s + x.score, 0) / scores.length).toFixed(1) : "–";
  const stats = [["XP", list.reduce((s, a) => s + a.points, 0)], ["Breaks", list.filter((a) => a.role === "speaker").length], ["Adj breaks", count("adjudication", "break")], [`Mock avg (${scores?.length ?? 0})`, average]];
  return (
    <>
      <div>
        <h1 className="h1">{p.full_name}</h1>
        {p.nickname && <p>“{p.nickname}”</p>}
        <p className="mt-1">Year {p.year} · {p.branch} · {p.domains.map((d: string) => DOMAINS[d]).join(", ")}</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {stats.map(([label, value]) => <div key={label} className="card"><p className="label">{label}</p><p className="font-display text-3xl">{value}</p></div>)}
      </div>
      <section className="card">
        <h2 className="h2 mb-2">Breaks by stage</h2>
        <table className="w-full text-left">
          <thead><tr><th>Furthest stage</th><th>Novice</th><th>Open</th></tr></thead>
          <tbody>{Object.entries(RESULTS).map(([key, label]) => <tr key={key} className="border-t border-ink/20"><td className="py-1">{label}</td><td>{count("novice", key)}</td><td>{count("open", key)}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="card">
        <h2 className="h2 mb-2">Participation</h2>
        {Object.entries(PARTICIPATION).map(([key, label]) => <p key={key} className="flex justify-between border-t border-ink/20 py-1"><span>{label}</span><span>{count("participation", key)}</span></p>)}
      </section>
      <h2 className="h2">Record</h2>
      {!list.length && <p className="card">No approved achievements yet.</p>}
      {list.map((a) => (
        <article key={a.id} className="card">
          <p className="label text-red">{day(a.event_date)} · +{a.points} XP</p>
          <h3 className="h2">{a.tournament}</h3>
          <p>{CATEGORIES[a.category]} · {resultLabel(a.result)}{a.teammates ? ` · with ${a.teammates}` : ""}</p>
        </article>
      ))}
    </>
  );
}
