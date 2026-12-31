"use client";
import { useTasks } from "@/context/taskContext";
import { useEvents } from "@/context/eventsContext";
import { useWorkspaceListener, workspaceChanged } from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import { isLate, statusOf } from "@/utils/tasks";
import { Person, Project, ProjectTask, Task } from "@/utils/types";
import axios from "axios";
import { Hand, Plus, Search, UserRound } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import TaskCard, { DRAG } from "../tasks/TaskCard";
import Avatar from "../ui/Avatar";
import { Skeleton } from "../ui/Page";
import { progressOf } from "./progress";

// the groups inside a person's column, in the order they matter
const groups = [
  { id: "progress", label: "In progress", dot: "bg-yellow-500" },
  { id: "todo", label: "To do", dot: "bg-slate-400" },
  { id: "done", label: "Done", dot: "bg-emerald-500" },
] as const;

interface Props {
  project: Project;
  userId: string;
  highlight?: string;
}

// one lane per member, then whatever nobody has picked up
function TeamBoard({ project, userId, highlight }: Props) {
  const listen = useEvents();
  const { openModalForAdd } = useTasks();
  const [tasks, setTasks] = useState<ProjectTask[] | null>(null);
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [over, setOver] = useState<string | null>(null);
  const base = `${API}/projects/${project._id}/tasks`;

  const load = useCallback(async () => {
    try {
      const res = await axios.get(base);
      setTasks(res.data);
    } catch (error) {
      toast.error(errorMessage(error));
      setTasks((now) => now ?? []);
    }
  }, [base]);

  useEffect(() => {
    load();
    return listen((event) => {
      if (event.type === "connected" || (event.type === "tasks" && event.projectId === project._id)) load();
    });
  }, [load, listen, project._id]);

  useWorkspaceListener(load);

  const loaded = tasks !== null;
  useEffect(() => {
    if (highlight && loaded) document.getElementById(`task-${highlight}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [highlight, loaded]);

  if (!tasks) return <div className="flex gap-3"><Skeleton className="h-64 w-72" /><Skeleton className="h-64 w-72" /></div>;

  const memberIds = new Set(project.members.map((m) => m._id));
  const found = tasks.filter((t) => t.title.toLowerCase().includes(search.trim().toLowerCase()));
  const lane = (person: Person | null) => {
    const mine = (t: ProjectTask) => (person ? t.assignee?._id === person._id : !t.assignee || !memberIds.has(t.assignee._id));
    return { id: person?._id ?? "", person, all: tasks.filter(mine), shown: found.filter(mine) };
  };
  const lanes = [...project.members.map(lane), lane(null)].filter((l) => !onlyMine || l.id === userId);
  const overall = progressOf(tasks);

  // dropping a card on a lane gives the task to that person
  const drop = async (laneId: string, e: React.DragEvent) => {
    e.preventDefault();
    setOver(null);
    const task = tasks.find((t) => t._id === e.dataTransfer.getData(DRAG));
    if (!task || (task.assignee?._id ?? "") === laneId) return;
    try {
      await axios.patch(`${base}/${task._id}`, { assignee: laneId });
      workspaceChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const card = (task: ProjectTask): Task => ({
    ...task,
    status: task.status ?? "active",
    dueDate: task.dueDate ?? "",
    createdAt: task.createdAt ?? "",
    updatedAt: task.updatedAt ?? "",
    projectId: project._id,
  });

  const summary = [
    { label: "All tasks", value: tasks.length, tone: "text-slate-900" },
    { label: "To do", value: tasks.filter((t) => statusOf(t) === "todo").length, tone: "text-slate-500" },
    { label: "In progress", value: tasks.filter((t) => statusOf(t) === "progress").length, tone: "text-yellow-600" },
    { label: "Done", value: overall.done, tone: "text-emerald-600" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* where the whole project stands */}
      <section className="card flex flex-wrap items-center gap-x-10 gap-y-3 px-5 py-4">
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {summary.map((item) => (
            <div key={item.label} className="flex flex-col-reverse">
              <dt className="text-xs text-slate-500">{item.label}</dt>
              <dd className={`text-2xl font-bold tabular-nums ${item.tone}`}>{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="min-w-[12rem] flex-1">
          <p className="mb-1.5 flex justify-between text-xs font-medium text-slate-500">
            <span>Project progress</span>
            <span>{overall.percent}%</span>
          </p>
          <span aria-hidden className="block h-2.5 overflow-hidden rounded-full bg-slate-100">
            <span className="grow block h-full rounded-full bg-orange-600 transition-all duration-700" style={{ width: `${overall.percent}%` }} />
          </span>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[10rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" type="search" placeholder="Search tasks" aria-label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div role="group" aria-label="Whose tasks" className="flex rounded-full border border-slate-200 bg-white p-0.5">
          {[{ mine: false, label: "Everyone" }, { mine: true, label: "Just me" }].map((choice) => (
            <button key={choice.label} type="button" aria-pressed={onlyMine === choice.mine} onClick={() => setOnlyMine(choice.mine)} className={`h-8 rounded-full px-4 text-sm font-medium transition-colors ${onlyMine === choice.mine ? "bg-orange-600 text-white" : "text-slate-600 hover:text-orange-700"}`}>
              {choice.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn-primary ml-auto" onClick={() => openModalForAdd({ projectId: project._id })}>
          <Plus size={16} /> Add task
        </button>
      </div>

      <p className="flex items-center gap-2 rounded-sm bg-orange-50 px-3 py-2 text-sm text-slate-600">
        <Hand size={16} className="flex-shrink-0 text-orange-600" />
        Each box is one person. Drag a task from one box to another to hand it over.
      </p>

      <div className="stagger grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] items-start gap-4">
        {lanes.map(({ id, person, all, shown }) => {
          const name = person?.name ?? "Unassigned";
          const { done, total, percent } = progressOf(all);
          const late = all.filter(isLate).length;
          return (
            <section
              key={id || "none"}
              aria-label={name}
              onDragOver={(e) => {
                if (!e.dataTransfer.types.includes(DRAG)) return;
                e.preventDefault();
                setOver(id);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
              onDrop={(e) => drop(id, e)}
              className={`flex min-w-0 flex-col overflow-hidden rounded border-2 transition-colors ${over === id ? "border-dashed border-orange-500 bg-orange-50" : "border-slate-200 bg-white"}`}
            >
              <header className="border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-3">
                  {person ? (
                    <Avatar name={person.name} size="md" />
                  ) : (
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"><UserRound size={17} /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold">{name}{id === userId && <span className="ml-1.5 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">You</span>}</h2>
                    <p className="text-xs text-slate-500">
                      {person ? (total ? `${done} of ${total} done` : "No tasks yet") : `${total} waiting for an owner`}
                      {late > 0 && <span className="font-semibold text-red-600"> · {late} late</span>}
                    </p>
                  </div>
                  <button type="button" className="btn-icon border border-slate-200" aria-label={`New task for ${name}`} title={`New task for ${name}`} onClick={() => openModalForAdd({ projectId: project._id, assignee: id })}>
                    <Plus size={16} />
                  </button>
                </div>
                {person && (
                  <span aria-hidden className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <span className="block h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${percent}%` }} />
                  </span>
                )}
              </header>

              <div className="flex flex-col gap-4 p-3">
                {groups.map((group) => {
                  const here = shown.filter((t) => statusOf(t) === group.id);
                  if (!here.length) return null;
                  return (
                    <div key={group.id} className="flex flex-col gap-4">
                      <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${group.dot}`} /> {group.label} · {here.length}
                      </h3>
                      {here.map((task) => <TaskCard key={task._id} task={card(task)} highlight={task._id === highlight} />)}
                    </div>
                  );
                })}
                {shown.length === 0 && (
                  <button type="button" onClick={() => openModalForAdd({ projectId: project._id, assignee: id })} className="flex flex-col items-center gap-1.5 rounded-sm border border-dashed border-slate-300 py-6 text-sm text-slate-500 transition-colors hover:border-orange-400 hover:text-orange-600">
                    <Plus size={18} />
                    {search.trim() && total ? "No match. Add a task" : "Add a task"}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default TeamBoard;
