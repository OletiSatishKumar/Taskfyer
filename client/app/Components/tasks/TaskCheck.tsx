"use client";
import useTaskActions from "@/hooks/useTaskActions";
import { priorityOf } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { Check } from "lucide-react";
import React, { useState } from "react";

// the round tick box; its ring shows the priority
function TaskCheck({ task }: { task: Task }) {
  const { setStatus } = useTaskActions();
  const [ticked, setTicked] = useState(false); // only animates a tick made here
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setTicked(!task.completed);
        setStatus(task, task.completed ? "todo" : "done");
      }}
      aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
      title={task.completed ? "Reopen" : "Mark completed"}
      className={`group/check relative flex ${ticked ? "pop" : ""} transition-transform hover:scale-125 h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 ${task.completed ? "border-emerald-500 bg-emerald-500 text-white" : `${priorityOf(task.priority).ring} text-transparent hover:text-slate-500`}`}
    >
      <Check size={11} strokeWidth={4} />
      {ticked && <span aria-hidden className="burst pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-500" />}
    </button>
  );
}

export default TaskCheck;
