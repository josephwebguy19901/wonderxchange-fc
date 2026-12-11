"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/sessions", label: "Attendance", icon: "✓" },
  { href: "/players", label: "Players", icon: "👥" },
];

export function NavLinks({ variant }: { variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <>
      {LINKS.map((l) => {
        const active = path.startsWith(l.href);
        return variant === "top" ? (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${active ? "bg-white/15 text-gold" : "text-white/80 hover:text-white"}`}
          >
            {l.label}
          </Link>
        ) : (
          <Link
            key={l.href}
            href={l.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${active ? "text-maroon" : "text-stone-500"}`}
          >
            <span className="text-lg leading-none">{l.icon}</span>
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
