"use client";
import { useTasks } from "@/context/taskContext";
import useWorkspace from "@/hooks/useWorkspace";
import { descriptionOf, statusMeta } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { FolderKanban, Hash, ListTodo, Loader2, Search, SquareCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { navGroups } from "./nav";
import Overlay from "../ui/Overlay";

interface Result {
  id: string;
  group: string;
  title: string;
  note: string;
  icon: typeof Hash;
  open: () => void;
}

// searches what the app has already been given: your tasks, projects and their tasks
function CommandSearch({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { tasks, openModalForEdit } = useTasks();
  const { projects, loading } = useWorkspace();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = (...texts: string[]) => texts.some((t) => t.toLowerCase().includes(q));
    const go = (href: string) => () => router.push(href);

    const pages: Result[] = navGroups
      .flatMap((g) => g.items)
      .filter((item) => hit(item.label))
      .map((item) => ({ id: item.href, group: "Go to", title: item.label, note: "", icon: item.icon, open: go(item.href) }));
    if (!q) return pages;

    const mine: Result[] = tasks
      .filter((t: Task) => hit(t.title, descriptionOf(t)))
      .slice(0, 8)
      .map((t: Task) => ({ id: t._id, group: "My tasks", title: t.title, note: statusMeta(t).label, icon: ListTodo, open: () => openModalForEdit(t) }));
    const found: Result[] = projects
      .filter((p) => hit(p.name, p.description))
      .slice(0, 5)
      .map((p) => ({ id: p._id, group: "Projects", title: p.name, note: `${p.members.length} members`, icon: FolderKanban, open: go(`/projects/view?id=${p._id}`) }));
    const team: Result[] = projects
      .flatMap((p) => p.tasks.map((t) => ({ t, p })))
      .filter(({ t }) => hit(t.title, t.description ?? ""))
      .slice(0, 8)
      .map(({ t, p }) => ({ id: t._id, group: "Project tasks", title: t.title, note: p.name, icon: SquareCheck, open: go(`/projects/view?id=${p._id}&view=tasks&task=${t._id}`) }));
    const channels: Result[] = projects
      .flatMap((p) => p.channels.filter((c) => c.type !== "dm").map((c) => ({ c, p })))
      .filter(({ c }) => hit(c.name))
      .slice(0, 5)
      .map(({ c, p }) => ({ id: c._id, group: "Channels", title: c.name, note: p.name, icon: Hash, open: go(`/projects/view?id=${p._id}&view=${c._id}`) }));

    return [...mine, ...found, ...team, ...channels, ...pages];
  }, [query, tasks, projects, router, openModalForEdit]);

  useEffect(() => setIndex(0), [query]);
  useEffect(() => {
    document.getElementById(`result-${index}`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const choose = (result?: Result) => {
    if (!result) return;
    onClose();
    // after the search box has handed the focus back
    setTimeout(result.open);
  };

  return (
    <Overlay label="Search" variant="palette" onClose={onClose}>
      <div className="flex h-12 flex-shrink-0 items-center gap-3 border-b border-slate-200 px-4">
        <Search size={17} className="text-slate-400" />
        <input
          data-autofocus
          className="min-w-0 flex-1 border-0 bg-transparent text-sm focus:shadow-none"
          placeholder="Search tasks, projects and channels…"
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const step = e.key === "ArrowDown" ? 1 : -1;
              setIndex((i) => (results.length ? (i + step + results.length) % results.length : 0));
            }
            if (e.key === "Enter") choose(results[index]);
          }}
        />
        {loading && <Loader2 size={15} className="animate-spin text-slate-400" aria-label="Loading projects" />}
        <kbd className="rounded border border-slate-200 px-1.5 text-xs text-slate-400">Esc</kbd>
      </div>
      <div className="max-h-[55vh] min-h-0 overflow-y-auto p-2">
        {results.length === 0 && <p className="py-8 text-center text-sm text-slate-500">{loading ? "Searching…" : `Nothing matches “${query}”.`}</p>}
        {results.map((result, i) => {
          const Icon = result.icon;
          return (
            <React.Fragment key={`${result.group}-${result.id}`}>
              {result.group !== results[i - 1]?.group && <p className="px-2 pb-1 pt-2 text-xs font-semibold text-slate-400">{result.group}</p>}
              <button id={`result-${i}`} type="button" onClick={() => choose(result)} onMouseMove={() => setIndex(i)} className={`flex w-full items-center gap-3 rounded-sm px-2 py-2 text-left text-sm ${i === index ? "bg-emerald-50 text-emerald-700" : "text-slate-700"}`}>
                <Icon size={16} className="flex-shrink-0 opacity-70" />
                <span className="min-w-0 flex-1 truncate">{result.title}</span>
                <span className="max-w-[40%] flex-shrink-0 truncate text-xs text-slate-400">{result.note}</span>
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </Overlay>
  );
}

export default CommandSearch;
