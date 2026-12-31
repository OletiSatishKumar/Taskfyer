"use client";
import useTaskActions from "@/hooks/useTaskActions";
import { Status, statusOf, statuses } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import TaskCard, { DRAG } from "./TaskCard";
import { noteMotion } from "./noteMotion";

function TaskBoard({ tasks, onAdd }: { tasks: Task[]; onAdd: (status: Status) => void }) {
  const { setStatus } = useTaskActions();
  const [over, setOver] = useState<Status | null>(null);

  const drop = (status: Status, e: React.DragEvent) => {
    e.preventDefault();
    setOver(null);
    const task = tasks.find((t) => t._id === e.dataTransfer.getData(DRAG));
    if (task && statusOf(task) !== status) setStatus(task, status);
  };

  return (
    <div className="grid items-start gap-4 md:grid-cols-3">
      {statuses.map((column) => {
        const list = tasks.filter((t) => statusOf(t) === column.id);
        return (
          <section
            key={column.id}
            aria-label={column.label}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes(DRAG)) return;
              e.preventDefault();
              setOver(column.id);
            }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
            onDrop={(e) => drop(column.id, e)}
            className={`flex min-w-0 flex-col gap-4 rounded border p-3 transition-colors ${over === column.id ? "border-emerald-300 bg-emerald-50" : "border-transparent bg-slate-100/70"}`}
          >
            <header className="flex h-8 items-center gap-2 px-1">
              <span className={`h-2 w-2 rounded-full ${column.dot}`} />
              <h2 className="section-title">{column.label}</h2>
              <span className="text-xs text-slate-400">{list.length}</span>
              <button type="button" className="btn-icon ml-auto !h-7 !w-7" onClick={() => onAdd(column.id)} aria-label={`Add task to ${column.label}`}>
                <Plus size={16} />
              </button>
            </header>
            <AnimatePresence mode="popLayout">
              {list.map((task, i) => (
                <motion.div key={task._id} {...noteMotion}>
                  <TaskCard task={task} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
            {list.length === 0 && <p className="rounded-sm border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">No tasks</p>}
          </section>
        );
      })}
    </div>
  );
}

export default TaskBoard;
