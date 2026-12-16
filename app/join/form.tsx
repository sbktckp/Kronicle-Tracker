"use client";
import { useActionState, useState } from "react";
import { register } from "@/app/actions";
import { DOMAINS } from "@/lib/labels";

export default function JoinForm({ name, roll }: { name: string; roll: string }) {
  const [error, action, busy] = useActionState(register, "");
  const [form, setForm] = useState({ full_name: name, roll, year: "1", branch: "", phone: "" });
  const [domains, setDomains] = useState<string[]>([]);
  const bind = (k: keyof typeof form) => ({
    name: k, value: form[k], required: true, className: "field",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value }),
  });
  return (
    <form action={action} className="space-y-4">
      <label className="block"><span className="label">Full name</span><input {...bind("full_name")} minLength={2} maxLength={80} /></label>
      <label className="block"><span className="label">Roll number{roll && " (from your email)"}</span><input {...bind("roll")} minLength={4} maxLength={20} inputMode="numeric" readOnly={!!roll} /></label>
      <label className="block"><span className="label">Year</span>
        <select {...bind("year")}>{[1, 2, 3, 4, 5].map((y) => <option key={y}>{y}</option>)}</select></label>
      <label className="block"><span className="label">Branch</span><input {...bind("branch")} minLength={2} maxLength={60} placeholder="CSE" /></label>
      <label className="block"><span className="label">Phone</span><input {...bind("phone")} type="tel" pattern="\+?[0-9 ]{10,15}" /></label>
      <fieldset>
        <legend className="label">Domains (pick 1 or 2)</legend>
        {Object.entries(DOMAINS).map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="domains" value={key} className="size-5 accent-ink"
              checked={domains.includes(key)} disabled={!domains.includes(key) && domains.length >= 2}
              onChange={(e) => setDomains(e.target.checked ? [...domains, key] : domains.filter((d) => d !== key))} />
            {label}
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="card text-red">{error}</p>}
      <button className="btn w-full" disabled={busy || !domains.length}>{busy ? "Sending…" : "Request to join"}</button>
    </form>
  );
}
