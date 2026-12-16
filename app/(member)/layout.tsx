import Link from "next/link";
import { requireMember } from "@/lib/auth";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const me = await requireMember();
  const nav = [["/home", "Home"], ["/leaderboard", "Ranks"], ["/xp", "Claim XP"], [`/members/${me.id}`, "Profile"], ...(me.is_admin ? [["/admin", "Admin"]] : [])];
  return (
    <>
      <header className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
        <Link href="/home" className="flex items-center gap-2 font-display text-2xl uppercase text-red"><img src="/logo.jpg" alt="" width={44} height={44} className="rounded-full" />Kronicle</Link>
        <form action="/auth/signout" method="post"><button className="min-h-11 underline">Sign out</button></form>
      </header>
      <main className="mx-auto max-w-2xl space-y-5 p-5 pb-28">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 flex border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom)]">
        {nav.map(([href, label]) => <Link key={href} href={href} className="flex min-h-14 flex-1 items-center justify-center text-sm font-bold">{label}</Link>)}
      </nav>
    </>
  );
}
