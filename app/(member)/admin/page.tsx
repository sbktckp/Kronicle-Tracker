import { db } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
import { addAnnouncement, addEvent, reviewClaim, reviewMember } from "@/app/actions";
import { CATEGORIES, DOMAINS, resultLabel } from "@/lib/labels";

export default async function Admin() {
  await requireAdmin();
  const supabase = await db();
  const [{ data: members }, { data: claims }] = await Promise.all([
    supabase.from("kronicle_profiles").select("*, kronicle_private(email,roll_number,phone)").eq("status", "pending").order("created_at"),
    supabase.from("kronicle_xp_claims").select("*, kronicle_profiles(full_name)").eq("status", "pending").order("created_at"),
  ]);
  const paths = (claims ?? []).flatMap((c) => (c.proof_path ? [c.proof_path as string] : []));
  const { data: signed } = paths.length ? await supabase.storage.from("kronicle-proofs").createSignedUrls(paths, 3600) : { data: [] };
  const url = (path: string) => signed?.find((s) => s.path === path)?.signedUrl;

  return (
    <>
      <h1 className="h1">Admin</h1>
      <h2 className="h2">New members ({members?.length ?? 0})</h2>
      {members?.map((m) => {
        const info = Array.isArray(m.kronicle_private) ? m.kronicle_private[0] : m.kronicle_private;
        return (
          <form key={m.id} action={reviewMember} className="card space-y-2">
            <input type="hidden" name="id" value={m.id} />
            <h3 className="h2">{m.full_name}</h3>
            <p className="break-all text-sm">{info?.email}<br />Roll {info?.roll_number} · {info?.phone}<br />Year {m.year} · {m.branch} · {m.domains.map((d: string) => DOMAINS[d]).join(", ")}</p>
            <div className="flex gap-3"><button name="status" value="approved" className="btn">Approve</button><button name="status" value="rejected" className="btn btn-light">Reject</button></div>
          </form>
        );
      })}

      <h2 className="h2">XP claims ({claims?.length ?? 0})</h2>
      {claims?.map((c) => (
        <form key={c.id} action={reviewClaim} className="card space-y-2">
          <input type="hidden" name="id" value={c.id} />
          <h3 className="h2">{c.kronicle_profiles?.full_name}</h3>
          <p>{c.tournament} · {c.event_date}<br />{CATEGORIES[c.category]} · {resultLabel(c.result)}{c.teammates ? ` · with ${c.teammates}` : ""}</p>
          <p className="flex gap-4 underline">
            {c.proof_path && <a href={url(c.proof_path) ?? undefined} target="_blank" rel="noreferrer">Proof file</a>}
            {c.proof_link && <a href={c.proof_link} target="_blank" rel="noreferrer">Proof link</a>}
          </p>
          <input name="note" placeholder="Note (optional)" className="field" />
          <div className="flex gap-3"><button name="status" value="approved" className="btn">Approve</button><button name="status" value="rejected" className="btn btn-light">Reject</button></div>
        </form>
      ))}

      <h2 className="h2">Post an announcement</h2>
      <form action={addAnnouncement} className="card space-y-3">
        <input name="title" required placeholder="Title" className="field" />
        <textarea name="body" required rows={4} placeholder="Message" className="field" />
        <button className="btn">Post</button>
      </form>

      <h2 className="h2">Add an event (public)</h2>
      <form action={addEvent} className="card space-y-3">
        <input name="title" required placeholder="Event name" className="field" />
        <label className="block"><span className="label">Starts (IST)</span><input name="starts_at" type="datetime-local" required className="field" /></label>
        <input name="location" placeholder="Location" className="field" />
        <input name="link" type="url" placeholder="https:// link" className="field" />
        <button className="btn">Add event</button>
      </form>
    </>
  );
}
