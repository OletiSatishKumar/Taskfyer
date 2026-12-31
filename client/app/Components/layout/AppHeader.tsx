"use client";
import { ChevronRight, Menu as MenuIcon, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Avatar from "../ui/Avatar";
import Menu from "../ui/Menu";
import { crumbsFor } from "./nav";
import NotificationDropdown from "./NotificationDropdown";
import useUserMenu from "./useUserMenu";

interface Props {
  onMenu: () => void;
  onSearch: () => void;
}

const key = "rounded border border-slate-200 bg-white px-1.5 text-[0.7rem] font-medium text-slate-400";

function AppHeader({ onMenu, onSearch }: Props) {
  const pathname = usePathname();
  const { user, items, header } = useUserMenu();
  const [mod, setMod] = useState("Ctrl");
  const crumbs = crumbsFor(pathname);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod("⌘");
  }, []);

  return (
    <header className="flex h-16 flex-shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 md:px-4">
      <button type="button" className="btn-icon md:hidden" onClick={onMenu} aria-label="Open menu">
        <MenuIcon size={19} />
      </button>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm">
          {crumbs.map((crumb, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={crumb.label} className={`flex min-w-0 items-center gap-1.5 ${last ? "" : "hidden sm:flex"}`}>
                {crumb.href ? (
                  <Link href={crumb.href} className="truncate text-slate-500 hover:text-slate-900">{crumb.label}</Link>
                ) : (
                  <span className={`truncate ${last ? "font-semibold text-slate-900" : "text-slate-500"}`} aria-current={last ? "page" : undefined}>{crumb.label}</span>
                )}
                {!last && <ChevronRight size={14} className="flex-shrink-0 text-slate-300" />}
              </li>
            );
          })}
        </ol>
      </nav>

      <button type="button" onClick={onSearch} className="hidden h-9 w-96 flex-shrink-0 items-center gap-2 rounded-sm border border-slate-200 bg-slate-50 px-3 text-sm text-slate-400 hover:border-slate-300 lg:flex">
        <Search size={15} />
        <span className="flex-1 text-left">Search…</span>
        <kbd className={key}>{mod} K</kbd>
      </button>
      <div className="flex flex-shrink-0 items-center justify-end gap-2 lg:flex-1">
        <button type="button" onClick={onSearch} className="btn-icon lg:hidden" aria-label="Search">
          <Search size={18} />
        </button>
        <NotificationDropdown />
        <Menu label="Account menu" header={header} items={items} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full" trigger={<Avatar name={user.name} photo={user.photo} />} />
      </div>
    </header>
  );
}

export default AppHeader;
