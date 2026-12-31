"use client";
import { useTasks } from "@/context/taskContext";
import { isLate, statusOf } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { ChevronsUpDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { LayoutGroup, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useId, useState } from "react";
import Avatar from "../ui/Avatar";
import Menu from "../ui/Menu";
import { CountKey, isActive, navGroups } from "./nav";
import useUserMenu from "./useUserMenu";

interface Props {
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}

function AppSidebar({ collapsed, onToggle, onNavigate }: Props) {
  const pathname = usePathname();
  const { tasks } = useTasks();
  const group = useId(); // the drawer and the sidebar each slide their own highlight
  const { user, items, header } = useUserMenu();
  // drawn outside the scrolling list, so it is never cut off
  const [tip, setTip] = useState<{ label: string; top: number; left: number } | null>(null);

  const counts: Record<CountKey, number> = {
    todo: tasks.filter((t: Task) => statusOf(t) === "todo").length,
    progress: tasks.filter((t: Task) => statusOf(t) === "progress").length,
    done: tasks.filter((t: Task) => t.completed).length,
    late: tasks.filter(isLate).length,
  };

  const tooltip = (label: string) =>
    collapsed
      ? {
          onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
            const box = e.currentTarget.getBoundingClientRect();
            setTip({ label, top: box.top + box.height / 2, left: box.right + 8 });
          },
          onMouseLeave: () => setTip(null),
          onFocus: (e: React.FocusEvent<HTMLElement>) => {
            const box = e.currentTarget.getBoundingClientRect();
            setTip({ label, top: box.top + box.height / 2, left: box.right + 8 });
          },
          onBlur: () => setTip(null),
        }
      : {};

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className={`flex h-14 flex-shrink-0 items-center border-b border-slate-200 ${collapsed ? "justify-center" : "gap-2 px-4"}`}>
        {!collapsed && (
          <Link href="/" className="mr-auto flex items-center gap-2" onClick={onNavigate}>
            <Image src="/logo.png" width={28} height={28} alt="" className="h-7 w-7" priority />
            <span className="text-base font-bold text-slate-900">Taskfyer</span>
          </Link>
        )}
        {onToggle && (
          <button type="button" className="btn-icon" onClick={() => { setTip(null); onToggle(); }} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} {...tooltip("Expand sidebar")}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        )}
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3">
        <LayoutGroup id={group}>
        {navGroups.map((group, i) => (
          <div key={group.title} className={i ? "mt-4" : ""}>
            {collapsed ? (
              i > 0 && <div className="mx-2 mb-3 border-t border-slate-200" />
            ) : (
              <p className="mb-1 px-2.5 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-400">{group.title}</p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const count = "count" in item ? counts[item.count as CountKey] : 0;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      className={`group relative isolate flex h-9 items-center gap-3 rounded-sm text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-1 ${collapsed ? "justify-center" : "px-2.5"} ${active ? "text-white" : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"}`}
                      {...tooltip(item.label)}
                    >
                      {active && <motion.span layoutId="active" aria-hidden className="absolute inset-0 -z-10 rounded-sm bg-orange-600" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                      <Icon size={18} className="flex-shrink-0 transition-transform group-hover:-rotate-12 group-hover:scale-125" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                      {!collapsed && count > 0 && (
                        <span className={`ml-auto text-xs ${active ? "font-semibold text-white" : item.label === "Overdue" ? "font-semibold text-red-600" : "text-slate-400"}`}>{count}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        </LayoutGroup>
      </nav>

      <div className="flex-shrink-0 border-t border-slate-200 p-3">
        <Menu
          label="Account menu"
          header={header}
          items={items}
          className={`flex h-11 w-full items-center gap-2.5 rounded-sm hover:bg-slate-200/60 ${collapsed ? "justify-center" : "px-2"}`}
          trigger={
            <>
              <Avatar name={user.name} photo={user.photo} />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-semibold text-slate-900">{user.name}</span>
                    <span className="block truncate text-xs text-slate-500">{user.email}</span>
                  </span>
                  <ChevronsUpDown size={15} className="text-slate-400" />
                </>
              )}
            </>
          }
        />
      </div>

      {collapsed && tip && (
        <span role="tooltip" style={{ top: tip.top, left: tip.left }} className="pointer-events-none fixed z-[80] -translate-y-1/2 whitespace-nowrap rounded-sm bg-slate-900 px-2 py-1 text-xs font-medium text-white">
          {tip.label}
        </span>
      )}
    </div>
  );
}

export default AppSidebar;
