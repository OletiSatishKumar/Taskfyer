"use client";
import useTaskActions from "@/hooks/useTaskActions";
import { descriptionOf } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { Hash } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import Avatar from "../ui/Avatar";
import { DueText, PriorityBadge, StatusBadge } from "../ui/Badges";
import TaskCheck from "./TaskCheck";
import TaskMenu from "./TaskMenu";

export const DRAG = "text/taskfyer";

// paper colour follows the priority
const paper: Record<string, string> = { high: "bg-rose-200/80", medium: "bg-amber-200/80", low: "bg-sky-200/80" };

// the same task always leans the same way
const tiltOf = (id: string) => ((Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % 7) - 3) * 0.6;

const stamp = "stamp hand pointer-events-none rounded border-[3px] border-emerald-600/70 px-2 font-bold uppercase leading-7 text-emerald-700/80";

interface Props {
  task: Task;
  highlight?: boolean;
  draggable?: boolean;
  square?: boolean;
  index?: number;
}

// one task as a sticky note; boards drag it, the list does not
function TaskCard({ task, highlight, draggable = true, square, index = 0 }: Props) {
  const { edit } = useTaskActions();
  const description = descriptionOf(task);
  const box = useRef<HTMLElement>(null);
  // just created: it gets slapped onto the board
  const [fresh] = useState(() => !!task.createdAt && Date.now() - new Date(task.createdAt).getTime() < 8000);

  useEffect(() => {
    if (fresh) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [fresh]);

  return (
    <article
      ref={box}
      id={`task-${task._id}`}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG, task._id);
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={() => edit(task)}
      style={{ "--tilt": `${tiltOf(task._id)}deg`, "--delay": fresh ? "0s" : `${Math.min(index, 12) * 0.05}s` } as React.CSSProperties}
      className={`note group flex cursor-pointer flex-col text-slate-900 ${paper[task.priority] ?? paper.low} ${square ? "aspect-square min-h-0 min-w-0 p-4 pt-5" : "p-3 pt-4"} ${fresh ? "note-fresh" : ""} ${highlight ? "ring-2 ring-indigo-500" : ""}`}
    >
      <div className="flex items-start gap-2.5">
        <TaskCheck task={task} />
        <button type="button" className={`hand min-w-0 flex-1 break-words text-left text-[1.4rem] font-bold leading-6 ${square ? "line-clamp-3" : ""} ${task.completed ? "text-slate-500 line-through" : ""}`}>
          {task.title}
        </button>
        <span className="-mr-1 -mt-1">
          <TaskMenu task={task} className="md:opacity-0 md:focus:opacity-100 md:group-hover:opacity-100 md:aria-expanded:opacity-100" />
        </span>
      </div>
      {description && <p className={`hand mt-1.5 break-words pl-[1.875rem] text-[1.1rem] font-medium leading-5 text-slate-700 ${square && !task.completed ? "line-clamp-4" : "line-clamp-2"}`}>{description}</p>}
      {square && task.completed && <span aria-hidden className={`${stamp} absolute bottom-16 right-4 text-2xl`}>Done</span>}
      <div className={`flex flex-wrap items-center gap-2 ${square ? "mt-auto pr-3 pt-2" : "mt-2.5 pl-[1.875rem]"}`}>
        <PriorityBadge priority={task.priority} />
        <StatusBadge task={task} />
        <DueText task={task} />
        {task.projectName && (
          <span className="inline-flex min-w-0 items-center gap-1 text-xs text-slate-600">
            <Hash size={12} />
            <span className="max-w-[8rem] truncate">{task.projectName}</span>
          </span>
        )}
        {!square && task.completed && <span aria-hidden className={`${stamp} ml-auto mr-3 text-lg`}>Done</span>}
        {task.assignee && !task.projectName && <Avatar name={task.assignee.name} size="xs" className="ml-auto" />}
      </div>
    </article>
  );
}

export default TaskCard;
