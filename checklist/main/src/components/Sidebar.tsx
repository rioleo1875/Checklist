"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, KanbanSquare, LayoutDashboard, ListChecks, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: ListChecks },
  { href: "/board", label: "Board", icon: KanbanSquare },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-56 flex-col border-r border-line bg-white p-4 md:flex dark:border-[#3a2f50] dark:bg-[#1e1730]">
        <p className="px-2 pb-6 font-display text-2xl font-semibold text-brand">checklist</p>
        <nav className="flex-1 space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                path.startsWith(href)
                  ? "bg-brand-soft text-brand dark:bg-[#2e2445] dark:text-brand"
                  : "text-ink/70 hover:bg-brand-soft/60 dark:text-[#b0a0c8] dark:hover:bg-[#2e2445]"
              )}
            >
              <Icon size={18} /> {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={logout}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink/70 hover:bg-brand-soft/60 dark:text-[#b0a0c8] dark:hover:bg-[#2e2445] transition-colors"
        >
          <LogOut size={18} /> Log out
        </button>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-white py-1.5 md:hidden dark:border-[#3a2f50] dark:bg-[#1e1730]">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[11px]",
              path.startsWith(href) ? "text-brand" : "text-ink/60 dark:text-[#b0a0c8]"
            )}
          >
            <Icon size={20} /> {label}
          </Link>
        ))}
        <button
          onClick={logout}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] text-ink/60 dark:text-[#b0a0c8]"
        >
          <LogOut size={20} /> Log out
        </button>
      </nav>
    </>
  );
}
