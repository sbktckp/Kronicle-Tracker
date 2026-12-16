import Link from "next/link";
import { db } from "@/lib/supabase";
import { DOMAINS } from "@/lib/labels";

type Row = { id: string; full_name: string; nickname: string | null; domains: string[]; total: number };

export default async function Leaderboard() {
  const supabase = await db();
  const { data, error } = await supabase.rpc("kronicle_leaderboard");
  if (error) throw new Error(error.message);
  return (
    <>
      <h1 className="h1">Leaderboard</h1>
      <p>Lifetime XP. Tap a name to see their record.</p>
      <ol className="space-y-3">
        {(data as Row[]).map((r, i) => (
          <li key={r.id}>
            <Link href={`/members/${r.id}`} className="card flex items-center gap-4">
              <span className="font-display w-9 text-2xl font-black text-red">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="h2 block truncate">{r.full_name}</span>
                <span className="block truncate text-sm">{r.nickname ? `“${r.nickname}” · ` : ""}{r.domains.map((d) => DOMAINS[d]).join(", ")}</span>
              </span>
              <span className="text-right"><span className="font-display block text-2xl font-black">{r.total}</span><span className="text-xs">XP</span></span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
