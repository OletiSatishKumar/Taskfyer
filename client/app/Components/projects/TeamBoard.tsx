"use client";
import { useTasks } from "@/context/taskContext";
import { useEvents } from "@/context/eventsContext";
import { useWorkspaceListener, workspaceChanged } from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import { isLate, statusOf } from "@/utils/tasks";
import { Person, Project, ProjectTask, Task } from "@/utils/types";
import axios from "axios";
import { Plus, Search, UserRound } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import TaskCard, { DRAG } from "../tasks/TaskCard";
import Avatar from "../ui/Avatar";
import { Skeleton } from "../ui/Page";
import { progressOf } from "./progress";

const order = { progress: 0, todo: 1, done: 2 };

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

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[10rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" type="search" placeholder="Search tasks" aria-label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <button type="button" aria-pressed={onlyMine} onClick={() => setOnlyMine(!onlyMine)} className={`btn-secondary ${onlyMine ? "!border-emerald-200 !bg-emerald-50 !text-emerald-700" : ""}`}>
          Only my tasks
        </button>
        <span className="text-sm text-slate-500">{overall.done} of {overall.total} done</span>
        <button type="button" className="btn-primary ml-auto" onClick={() => openModalForAdd({ projectId: project._id })}>
          <Plus size={16} /> Add task
        </button>
      </div>
      <p className="text-xs text-slate-400">Drag a card onto a person to hand it over.</p>

      <div className="flex flex-col gap-3 md:flex-row md:items-start md:overflow-x-auto md:pb-2">
        {lanes.map(({ id, person, all, shown }) => {
          const name = person?.name ?? "Unassigned";
          const { done, total } = progressOf(all);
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
              className={`flex min-w-0 flex-col gap-2 rounded border p-2 transition-colors md:w-72 md:flex-shrink-0 ${over === id ? "border-emerald-300 bg-emerald-50" : "border-transparent bg-slate-100/70"}`}
            >
              <header className="flex items-center gap-2.5 px-1 py-1">
                {person ? (
                  <Avatar name={person.name} />
                ) : (
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-slate-400"><UserRound size={15} /></span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold">{name}{id === userId && <span className="font-normal text-slate-400"> (you)</span>}</h2>
                  <p className="text-xs text-slate-500">
                    {total} assigned · {done} done
                    {late > 0 && <span className="font-semibold text-red-600"> · {late} late</span>}
                  </p>
                </div>
                <button type="button" className="btn-icon !h-7 !w-7" aria-label={`New task for ${name}`} onClick={() => openModalForAdd({ projectId: project._id, assignee: id })}>
                  <Plus size={16} />
                </button>
              </header>
              {[...shown]
                .sort((a, b) => order[statusOf(a)] - order[statusOf(b)])
                .map((task) => <TaskCard key={task._id} task={card(task)} highlight={task._id === highlight} />)}
              {shown.length === 0 && <p className="rounded-sm border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">No tasks</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default TeamBoard;
