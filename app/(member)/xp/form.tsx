"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserDb } from "@/lib/supabase-browser";
import { PARTICIPATION, RESULTS } from "@/lib/labels";

export default function ClaimForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [role, setRole] = useState("speaker");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const f = new FormData(el);
    const file = f.get("proof") as File;
    const link = String(f.get("link")).trim();
    if (!file.size && !link) return setMessage("Attach a proof file or a proof link.");
    if (file.size > 5 * 1024 * 1024) return setMessage("The file is larger than 5 MB.");
    setBusy(true); setMessage("");
    const supabase = browserDb();
    let path: string | null = null;
    if (file.size) {
      path = `${userId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
      const { error } = await supabase.storage.from("kronicle-proofs").upload(path, file);
      if (error) { setBusy(false); return setMessage("Upload failed. Use an image or a PDF."); }
    }
    const adj = role === "adjudicator";
    const took = role === "participant";
    const { error } = await supabase.from("kronicle_xp_claims").insert({
      tournament: String(f.get("tournament")).trim(), event_date: f.get("date"), role,
      category: took ? "participation" : adj ? "adjudication" : f.get("category"), result: adj ? "break" : f.get("result"),
      teammates: String(f.get("teammates") ?? "").trim() || null, proof_path: path, proof_link: link || null,
    });
    setBusy(false);
    if (error) return setMessage("Could not submit. Check the fields and try again.");
    el.reset(); setRole("speaker"); setMessage("Sent for approval.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <label className="block"><span className="label">Tournament or mock</span><input name="tournament" required minLength={2} maxLength={120} className="field" /></label>
      <label className="block"><span className="label">Date</span><input name="date" type="date" required className="field" /></label>
      <label className="block"><span className="label">You were</span>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="field"><option value="speaker">Speaker who broke</option><option value="participant">Participant</option><option value="adjudicator">Adjudicator who broke</option></select></label>
      {role === "participant" && (
        <label className="block"><span className="label">What you took part in</span><select name="result" className="field">{Object.entries(PARTICIPATION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      )}
      {role === "speaker" && (
        <>
          <label className="block"><span className="label">Category</span><select name="category" className="field"><option value="novice">Novice</option><option value="open">Open</option></select></label>
          <label className="block"><span className="label">Furthest result</span><select name="result" className="field">{Object.entries(RESULTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="block"><span className="label">Teammates (optional)</span><input name="teammates" maxLength={200} className="field" /></label>
        </>
      )}
      <label className="block"><span className="label">Proof file (image or PDF)</span><input name="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="field" /></label>
      <label className="block"><span className="label">Proof link</span><input name="link" type="url" placeholder="https://" className="field" /></label>
      {message && <p role="status" className="font-bold text-red">{message}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Submit for approval"}</button>
    </form>
  );
}
