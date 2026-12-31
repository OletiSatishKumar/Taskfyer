"use client";
import { SortKey, priorities, statuses } from "@/utils/tasks";
import { Search, SlidersHorizontal, X } from "lucide-react";
import React, { useState } from "react";

export interface Filters {
  search: string;
  priority: string;
  status: string;
  due: string;
  source: string;
  sort: SortKey;
}

export const noFilters: Filters = { search: "", priority: "", status: "", due: "", source: "personal", sort: "due" };

const dueChoices = [
  { id: "late", label: "Overdue" },
  { id: "today", label: "Due today" },
  { id: "week", label: "Next 7 days" },
  { id: "none", label: "No date" },
];

interface Props {
  value: Filters;
  onChange: (value: Filters) => void;
  projects: { _id: string; name: string }[];
  lockStatus?: boolean;
  lockDue?: boolean;
  children?: React.ReactNode;
}

function TaskFilters({ value, onChange, projects, lockStatus, lockDue, children }: Props) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });

  const sourceName = value.source === "assigned" ? "Assigned to me" : projects.find((p) => p._id === value.source)?.name ?? "Project";
  const active = [
    value.search && { key: "search", label: `“${value.search}”`, clear: { search: "" } },
    value.priority && { key: "priority", label: `${priorities.find((p) => p.id === value.priority)?.label} priority`, clear: { priority: "" } },
    value.status && { key: "status", label: statuses.find((s) => s.id === value.status)?.label, clear: { status: "" } },
    value.due && { key: "due", label: dueChoices.find((d) => d.id === value.due)?.label, clear: { due: "" } },
    value.source !== "personal" && { key: "source", label: sourceName, clear: { source: "personal" } },
  ].filter(Boolean) as { key: string; label: string; clear: Partial<Filters> }[];
  const picked = active.filter((f) => f.key !== "search").length;

  const select = (label: string, key: keyof Filters, options: { id: string; label: string }[], all?: string) => (
    <label className="label !gap-1 !text-xs !text-slate-500">
      {label}
      <select className="input" value={value[key]} onChange={(e) => set({ [key]: e.target.value })}>
        {all && <option value="">{all}</option>}
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="mb-4 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[10rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" type="search" placeholder="Search these tasks" aria-label="Search these tasks" value={value.search} onChange={(e) => set({ search: e.target.value })} />
        </label>
        <button type="button" className="btn-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={15} /> Filter
          {picked > 0 && <span className="badge !h-4 bg-indigo-600 !px-1.5 text-white">{picked}</span>}
        </button>
        <select className="input !w-auto" aria-label="Sort by" value={value.sort} onChange={(e) => set({ sort: e.target.value as SortKey })}>
          <option value="due">Sort: Due date</option>
          <option value="priority">Sort: Priority</option>
          <option value="newest">Sort: Newest</option>
          <option value="title">Sort: Title</option>
        </select>
        {children && <div className="ml-auto">{children}</div>}
      </div>

      {open && (
        <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {select("Priority", "priority", priorities, "Any priority")}
          {!lockStatus && select("Status", "status", statuses, "Any status")}
          {!lockDue && select("Due date", "due", dueChoices, "Any date")}
          {select("Project", "source", [{ id: "personal", label: "Personal tasks" }, { id: "assigned", label: "Assigned to me in projects" }, ...projects.map((p) => ({ id: p._id, label: p.name }))])}
        </div>
      )}

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {active.map((filter) => (
            <button key={filter.key} type="button" onClick={() => set(filter.clear)} className="badge !h-6 bg-indigo-50 text-indigo-700 hover:bg-indigo-100" aria-label={`Remove filter ${filter.label}`}>
              {filter.label} <X size={12} />
            </button>
          ))}
          <button type="button" className="text-xs font-medium text-slate-500 hover:text-slate-900" onClick={() => onChange({ ...noFilters, sort: value.sort })}>
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskFilters;
