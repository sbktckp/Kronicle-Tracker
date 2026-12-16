import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function Pending() {
  const me = await requireUser();
  if (!me.status) redirect("/join");
  if (me.status === "approved") redirect("/home");
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="h1">{me.status === "pending" ? "Waiting for approval" : "Not approved"}</h1>
      <p>{me.status === "pending" ? "An admin will review your request. Check back soon." : "If this is a mistake, check your details and apply again."}</p>
      {me.status === "rejected" && <Link href="/join" className="btn">Apply again</Link>}
      <form action="/auth/signout" method="post"><button className="btn btn-light w-full">Sign out</button></form>
    </main>
  );
}
