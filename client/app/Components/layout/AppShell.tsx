"use client";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import useBareLayout from "@/hooks/useBareLayout";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import TaskFormPanel from "../tasks/TaskFormPanel";
import { DialogProvider } from "../ui/Dialogs";
import Overlay from "../ui/Overlay";
import AppFooter from "./AppFooter";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import CommandSearch from "./CommandSearch";
import MobileNav from "./MobileNav";

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { openModalForAdd, editor } = useTasks();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("menu-closed");
    // narrower screens start with icons only
    setCollapsed(saved !== null ? saved === "true" : window.matchMedia("(max-width: 1100px)").matches);
  }, []);

  useEffect(() => setDrawer(false), [pathname]);

  const toggle = () => {
    localStorage.setItem("menu-closed", String(!collapsed));
    setCollapsed(!collapsed);
  };

  // on a project page a new task goes into that project
  const create = () => {
    setDrawer(false);
    const project = pathname === "/projects/view" ? new URLSearchParams(window.location.search).get("id") : null;
    openModalForAdd(project ? { projectId: project } : {});
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input,textarea,select,[contenteditable=true]");
      const busy = editor || document.querySelector("[aria-modal=true]");
      const key = e.key?.toLowerCase(); // browser autofill sends key events without a key
      if ((e.metaKey || e.ctrlKey) && key === "k") {
        e.preventDefault();
        if (!busy) setSearch(true);
      } else if (key === "n" && !typing && !busy && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        create();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex h-full overflow-hidden bg-slate-50 text-slate-900">
      <aside className={`hidden flex-shrink-0 border-r border-slate-200 transition-[width] duration-200 md:block ${collapsed ? "w-16" : "w-64"}`}>
        <AppSidebar collapsed={collapsed} onToggle={toggle} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader onMenu={() => setDrawer(true)} onSearch={() => setSearch(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</main>
        <AppFooter />
        <MobileNav onMore={() => setDrawer(true)} />
      </div>
      <AnimatePresence>
        {drawer && (
          <Overlay key="drawer" label="Menu" variant="left" onClose={() => setDrawer(false)}>
            <AppSidebar collapsed={false} onNavigate={() => setDrawer(false)} />
          </Overlay>
        )}
      </AnimatePresence>
      {search && <CommandSearch onClose={() => setSearch(false)} />}
      <TaskFormPanel />
    </div>
  );
}

// the signed-in frame; public pages are drawn without it
function AppShell({ children }: { children: React.ReactNode }) {
  const bare = useBareLayout();
  const { user } = useUserContext();

  useEffect(() => {
    document.documentElement.classList.toggle("compact", !bare);
  }, [bare]);

  if (bare || !user._id) {
    return <div className="main-layout h-full overflow-auto">{children}</div>;
  }
  return (
    <MotionConfig reducedMotion="user">
      <DialogProvider>
        <Shell>{children}</Shell>
      </DialogProvider>
    </MotionConfig>
  );
}

export default AppShell;
