import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import JoinForm from "./form";

export default async function Join() {
  const me = await requireUser();
  if (me.status === "approved") redirect("/home");
  return (
    <main className="mx-auto max-w-md space-y-5 p-5">
      <h1 className="h1">Tell us who you are</h1>
      <p className="break-all">Signed in as {me.email}. An admin approves every new member.</p>
      <JoinForm name={me.name} roll={/^(\d+)@kiit\.ac\.in$/.exec(me.email ?? "")?.[1] ?? ""} />
    </main>
  );
}
