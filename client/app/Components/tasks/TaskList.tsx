"use client";
import { Task } from "@/utils/types";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import React from "react";
import TaskCard from "./TaskCard";
import { noteMotion } from "./noteMotion";

// as many cards across as the space allows
function TaskList({ tasks, onAdd, empty }: { tasks: Task[]; onAdd?: () => void; empty?: React.ReactNode }) {
  return (
    <>
      {tasks.length === 0 && empty && <div className="card mb-3">{empty}</div>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-5 pt-2">
        <AnimatePresence mode="popLayout">
          {tasks.map((task, i) => (
            <motion.div key={task._id} {...noteMotion} className="min-w-0">
              <TaskCard task={task} index={i} draggable={false} square />
            </motion.div>
          ))}
        </AnimatePresence>
        {onAdd && (
          <button type="button" onClick={onAdd} className="lift flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded border border-dashed border-slate-300 text-sm font-medium text-slate-500 hover:border-emerald-400 hover:text-emerald-600">
            <Plus size={18} />
            Add task
          </button>
        )}
      </div>
    </>
  );
}

export default TaskList;
