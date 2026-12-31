"use client";
import { useTasks } from "@/context/taskContext";
import { descriptionOf, isLate, priorities, priorityOf, priorityRank, statusOf, statusPatch } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { Check, Layers, Pause, Pencil, Play, Plus, Search, SkipForward, Undo2 } from "lucide-react";
import React, { useState } from "react";
import { DueText, PriorityBadge, StatusBadge } from "../ui/Badges";
import { EmptyState, Page, PageHeader, PageSkeleton } from "../ui/Page";

const SWIPE = 120; // how far the card has to be dragged to count

// the one task in focus; swipe right for done, left for later
function FocusCard({ task, onDone, onLater }: { task: Task; onDone: () => void; onLater: () => void }) {
  const x = useMotionValue(0);
  const doneStamp = useTransform(x, [20, SWIPE], [0, 1]);
  const laterStamp = useTransform(x, [-SWIPE, -20], [1, 0]);
  const description = descriptionOf(task);

  return (
    <motion.article
      initial={{ opacity: 0, y: -40, rotate: -6, scale: 1.08 }}
      animate={{ opacity: 1, y: 0, rotate: -0.8, scale: 1 }}
      exit={{ opacity: 0, y: 80, rotate: 12, scale: 0.7, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      style={{ x }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.6}
      onDragEnd={(_, info) => {
        if (info.offset.x > SWIPE) onDone();
        else if (info.offset.x < -SWIPE) onLater();
      }}
      className={`relative flex min-h-[16rem] cursor-grab touch-pan-y flex-col overflow-hidden rounded-sm shadow-xl active:cursor-grabbing ${priorityOf(task.priority).id === "high" ? "bg-rose-200" : priorityOf(task.priority).id === "medium" ? "bg-amber-200" : "bg-sky-200"}`}
    >
      <span aria-hidden className={`h-1 ${priorityOf(task.priority).dot}`} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge task={task} />
          <DueText task={task} />
        </div>
        <h2 className="hand mt-4 break-words text-4xl font-bold leading-tight text-slate-900">{task.title}</h2>
        <p className="mt-3 line-clamp-5 whitespace-pre-wrap break-words text-sm text-slate-500">{description || "No description."}</p>
      </div>
      <motion.span style={{ opacity: doneStamp }} className="badge pointer-events-none absolute right-4 top-5 !h-7 bg-emerald-600 !px-3 text-white">Done</motion.span>
      <motion.span style={{ opacity: laterStamp }} className="badge pointer-events-none absolute right-4 top-5 !h-7 bg-slate-600 !px-3 text-white">Later</motion.span>
    </motion.article>
  );
}

function Deck() {
  const { tasks, loaded, openModalForAdd, openModalForEdit, updateTask, completedTasks } = useTasks();
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]); // pushed to the back
  const [picked, setPicked] = useState<string | null>(null); // chosen from the queue
  const [lastDone, setLastDone] = useState<Task | null>(null);

  if (!loaded) return <PageSkeleton />;

  // order: chosen task, then late, started, important; skipped ones go last
  const position = (task: Task) =>
    task._id === picked
      ? -1
      : skipped.includes(task._id)
      ? 100 + skipped.indexOf(task._id)
      : (isLate(task) ? 0 : 10) + (statusOf(task) === "progress" ? 0 : 5) + priorityRank(task.priority);
  const queue: Task[] = tasks
    .filter((t: Task) => !t.completed && (!priority || t.priority === priority))
    .filter((t: Task) => t.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a: Task, b: Task) => position(a) - position(b));
  const top = queue[0];
  const percent = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const started = top && statusOf(top) === "progress";

  const finish = (task: Task) => {
    setPicked(null);
    setLastDone(task);
    updateTask({ _id: task._id, completed: true });
  };
  const later = (task: Task) => {
    setPicked(null);
    setSkipped((ids) => [...ids.filter((id) => id !== task._id), task._id]);
  };
  const undo = () => {
    if (!lastDone) return;
    setPicked(lastDone._id);
    updateTask({ _id: lastDone._id, completed: false });
    setLastDone(null);
  };
  const toggleStart = () => {
    setPicked(top._id);
    updateTask({ _id: top._id, ...statusPatch(started ? "todo" : "progress") });
  };

  return (
    <Page>
      <PageHeader title="My Deck" note="One task at a time.">
        <button type="button" className="btn-primary" onClick={() => openModalForAdd()}>
          <Plus size={16} /> Add task
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[10rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" type="search" placeholder="Find a task" aria-label="Find a task" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select className="input !w-auto" aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {priorities.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        {lastDone && (
          <button type="button" className="btn-secondary ml-auto" onClick={undo}>
            <Undo2 size={15} /> Undo done
          </button>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-3 text-xs font-medium text-slate-500">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Tasks completed">
              <span className="block h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${percent}%` }} />
            </span>
            {completedTasks.length} of {tasks.length} done
          </div>
          {top ? (
            <>
              <AnimatePresence mode="wait" initial={false}>
                <FocusCard key={top._id} task={top} onDone={() => finish(top)} onLater={() => later(top)} />
              </AnimatePresence>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-center">
                <button type="button" className="btn-primary sm:w-32" onClick={toggleStart}>
                  {started ? <Pause size={15} /> : <Play size={15} />} {started ? "Pause" : "Start"}
                </button>
                <button type="button" className="btn bg-emerald-600 text-white hover:bg-emerald-700 sm:w-32" onClick={() => finish(top)}>
                  <Check size={16} /> Done
                </button>
                <button type="button" className="btn-secondary sm:w-32" disabled={queue.length < 2} onClick={() => later(top)}>
                  <SkipForward size={15} /> Later
                </button>
                <button type="button" className="btn-secondary sm:w-32" onClick={() => openModalForEdit(top)}>
                  <Pencil size={14} /> Edit
                </button>
              </div>
            </>
          ) : (
            <div className="card flex min-h-[16rem] items-center justify-center">
              <EmptyState icon={Layers} title={search || priority ? "No tasks match" : "All done!"} text={search || priority ? "Clear the search or priority filter." : "Your deck is empty."}>
                <button type="button" className="btn-secondary" onClick={() => openModalForAdd()}>Add a task</button>
              </EmptyState>
            </div>
          )}
        </div>

        <aside className="card min-w-0 overflow-hidden">
          <header className="flex h-11 items-center justify-between border-b border-slate-100 px-4">
            <h2 className="section-title">Up next</h2>
            <span className="text-xs text-slate-400">{Math.max(0, queue.length - 1)}</span>
          </header>
          {queue.length < 2 && <p className="px-4 py-6 text-center text-sm text-slate-400">Nothing else waiting.</p>}
          <ul className="max-h-[28rem] overflow-y-auto">
            {queue.slice(1).map((task) => (
              <li key={task._id}>
                <button type="button" onClick={() => setPicked(task._id)} className="flex w-full items-center gap-3 border-b border-slate-50 px-4 py-2.5 text-left hover:bg-slate-50">
                  <span className={`h-2 w-2 flex-shrink-0 rounded-full ${priorityOf(task.priority).dot}`} />
                  <span className="min-w-0 flex-1 truncate text-sm">{task.title}</span>
                  <DueText task={task} />
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Page>
  );
}

export default Deck;
