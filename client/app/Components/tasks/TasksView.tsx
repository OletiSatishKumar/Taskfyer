"use client";
import useFilteredTasks from "@/hooks/useFilteredTasks";
import { useTasks } from "@/context/taskContext";
import { Status, dueDay, statusOf, statusPatch, today } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { AlarmClock, CalendarDays, CircleCheck, CircleDashed, CircleDot, Columns3, List, ListTodo, Plus, SearchX } from "lucide-react";
import Link from "next/link";
import React from "react";
import { EmptyState, Page, PageHeader, Skeleton } from "../ui/Page";
import CalendarView from "./CalendarView";
import TaskBoard from "./TaskBoard";
import TaskFilters, { noFilters } from "./TaskFilters";
import TaskList from "./TaskList";

export type View = "list" | "board" | "calendar";
export type Scope = "all" | "todo" | "progress" | "done" | "late";

const pages = {
  all: { title: "My Tasks", icon: ListTodo, empty: "You have no tasks yet", text: "Create your first task to get going.", match: () => true },
  todo: { title: "To Do", icon: CircleDashed, empty: "Nothing waiting to be started", text: "New tasks land here.", match: (t: Task) => statusOf(t) === "todo" },
  progress: { title: "In Progress", icon: CircleDot, empty: "Nothing in progress", text: "Start a task and it shows up here.", match: (t: Task) => statusOf(t) === "progress" },
  done: { title: "Completed", icon: CircleCheck, empty: "Nothing completed yet", text: "Finished tasks are kept here.", match: (t: Task) => t.completed },
  late: { title: "Overdue", icon: AlarmClock, empty: "Nothing is overdue", text: "You are on top of your dates.", match: (t: Task) => !t.completed && dueDay(t) !== "" && dueDay(t) < today() },
};

const views = [
  { id: "list", label: "List", icon: List },
  { id: "board", label: "Board", icon: Columns3 },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
];

// the My Tasks page and the four status pages
function TasksView({ scope = "all", view = "list", title, switcher }: { scope?: Scope; view?: View; title?: string; switcher?: boolean }) {
  const page = pages[scope];
  const { openModalForAdd } = useTasks();
  const { filters, setFilters, projects, total, shown, loading } = useFilteredTasks(page.match);

  // what a task added from this view starts with
  const defaults = (extra: { status?: Status; dueDate?: string } = {}) => {
    const status = extra.status ?? (scope === "progress" || scope === "done" ? scope : "todo");
    const project = !["personal", "assigned"].includes(filters.source) ? { projectId: filters.source } : {};
    return { ...project, ...statusPatch(status), ...(extra.dueDate && { dueDate: extra.dueDate }) };
  };
  const add = () => openModalForAdd(defaults(view === "calendar" ? { dueDate: today() } : {}));

  const filtered = JSON.stringify({ ...filters, sort: "", source: "" }) !== JSON.stringify({ ...noFilters, sort: "", source: "" });
  const empty = filtered ? (
    <EmptyState icon={SearchX} title="No tasks match" text="Try another search or remove a filter.">
      <button type="button" className="btn-secondary" onClick={() => setFilters(noFilters)}>Clear filters</button>
    </EmptyState>
  ) : (
    <EmptyState icon={page.icon} title={page.empty} text={page.text} />
  );

  return (
    <Page>
      <PageHeader title={title ?? page.title} note={loading ? "Loading…" : `${total} task${total === 1 ? "" : "s"}${shown.length !== total ? ` · ${shown.length} shown` : ""}`}>
        <button type="button" className="btn-primary" onClick={add}>
          <Plus size={16} /> Add task
        </button>
      </PageHeader>

      <TaskFilters value={filters} onChange={setFilters} projects={projects} lockStatus={scope !== "all"} lockDue={scope === "late"}>
        {switcher && (
          <nav aria-label="View" className="flex rounded-sm bg-slate-200/60 p-0.5">
            {views.map(({ id, label, icon: Icon }) => (
              <Link key={id} href={id === "list" ? "/tasks" : `/tasks?view=${id}`} replace scroll={false} aria-current={view === id ? "page" : undefined} className={`flex h-8 items-center gap-1.5 rounded px-2.5 text-sm font-medium ${view === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
                <span className="sr-only sm:hidden">{label}</span>
              </Link>
            ))}
          </nav>
        )}
      </TaskFilters>

      {loading ? (
        <div className="flex flex-col gap-2"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
      ) : view === "board" ? (
        <TaskBoard tasks={shown} onAdd={(status) => openModalForAdd(defaults({ status }))} />
      ) : view === "calendar" ? (
        <CalendarView tasks={shown} onAdd={(dueDate) => openModalForAdd(defaults({ dueDate }))} />
      ) : (
        <TaskList tasks={shown} onAdd={scope === "late" ? undefined : add} empty={empty} />
      )}
    </Page>
  );
}

export default TasksView;
