"use client";
import { FolderKanban, Layers, LayoutDashboard, ListTodo, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { isActive } from "./nav";

const tabs = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "Deck", href: "/deck", icon: Layers },
  { label: "Projects", href: "/projects", icon: FolderKanban },
];

const tab = "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-medium";

function MobileNav({ onMore }: { onMore: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Quick" className="flex flex-shrink-0 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(({ label, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${tab} ${active ? "text-emerald-600" : "text-slate-500"}`}>
            <Icon size={19} />
            {label}
          </Link>
        );
      })}
      <button type="button" onClick={onMore} className={`${tab} text-slate-500`}>
        <Menu size={19} />
        More
      </button>
    </nav>
  );
}

export default MobileNav;
