import Link from "next/link";
import { getStaff } from "@/lib/auth";
import { logout } from "../login/actions";
import { Crest } from "@/components/Crest";
import { NavLinks } from "@/components/NavLinks";

const ROLE_LABEL = { director: "Technical Director", coach: "Head Coach", ceo: "CEO" };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStaff();
  return (
    <div className="min-h-dvh pb-20 sm:pb-0">
      <header className="sticky top-0 z-20 border-b-4 border-gold bg-maroon text-white shadow">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-2.5">
          <Link href="/sessions" className="flex items-center gap-2">
            <Crest size={40} />
            <span className="font-extrabold uppercase tracking-wide">Wonderxchange <span className="text-gold">FC</span></span>
          </Link>
          <nav className="ml-4 hidden gap-1 sm:flex">
            <NavLinks variant="top" />
          </nav>
          <div className="ml-auto flex items-center gap-3 text-right">
            <div className="hidden text-xs leading-tight sm:block">
              <div className="font-medium">{staff.name}</div>
              <div className="text-gold-light">{ROLE_LABEL[staff.role]}</div>
            </div>
            <form action={logout}>
              <button className="rounded-md border border-white/30 px-2.5 py-1 text-xs hover:bg-white/10">Log out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
        <NavLinks variant="bottom" />
      </nav>
    </div>
  );
}
