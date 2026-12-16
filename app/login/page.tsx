"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase-browser";

export default function Login() {
  const [error, setError] = useState("");
  useEffect(() => {
    const code = new URLSearchParams(location.search).get("error");
    if (code === "domain") setError("Use your @kiit.ac.in Google account.");
    else if (code) setError("Sign-in failed. Please try again.");
  }, []);
  async function signIn() {
    const { error } = await browserDb().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback`, queryParams: { prompt: "select_account" } },
    });
    if (error) setError(error.message);
  }
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center gap-5 p-6">
      <Link href="/" className="underline">← Home</Link>
      <h1 className="h1">Identify yourself</h1>
      <p>Members sign in with their college Google account.</p>
      {error && <p role="alert" className="card text-red">{error}</p>}
      <button onClick={signIn} className="btn">Continue with Google</button>
    </main>
  );
}
