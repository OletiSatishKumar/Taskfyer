"use client";
import useTaskActions from "@/hooks/useTaskActions";
import { DAY, dueDay, priorityOf, today } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import moment from "moment";
import React, { useState } from "react";
import { EmptyState } from "../ui/Page";
import TaskList from "./TaskList";

type Mode = "month" | "week" | "day";

function Chip({ task, onOpen }: { task: Task; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      title={`${task.title} (${priorityOf(task.priority).label} priority)`}
      className={`flex w-full min-w-0 items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs ${priorityOf(task.priority).badge} ${task.completed ? "line-through opacity-50" : ""}`}
    >
      <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${priorityOf(task.priority).dot}`} />
      <span className="truncate">{task.title}</span>
    </button>
  );
}

function CalendarView({ tasks, onAdd }: { tasks: Task[]; onAdd: (day: string) => void }) {
  const { edit } = useTaskActions();
  const [mode, setMode] = useState<Mode>("month");
  const [selected, setSelected] = useState(today());
  const date = moment(selected, DAY);

  const byDay = new Map<string, Task[]>();
  tasks.forEach((task) => {
    const day = dueDay(task);
    if (day) byDay.set(day, [...(byDay.get(day) ?? []), task]);
  });

  const move = (step: number) => setSelected(date.clone().add(step, mode === "month" ? "month" : mode === "week" ? "week" : "day").format(DAY));

  const start = mode === "month" ? date.clone().startOf("month").startOf("week") : date.clone().startOf("week");
  const count = mode === "week" ? 7 : date.clone().endOf("month").endOf("week").diff(start, "days") + 1;
  const days = Array.from({ length: count }, (_, i) => start.clone().add(i, "days"));

  const title =
    mode === "month" ? date.format("MMMM YYYY") : mode === "day" ? date.format("dddd, D MMMM YYYY") : `${start.format("D MMM")} – ${start.clone().add(6, "days").format("D MMM YYYY")}`;

  const dayTasks = byDay.get(selected) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <h2 className="mr-auto text-base font-semibold">{title}</h2>
          <div className="flex items-center">
            <button type="button" className="btn-icon" onClick={() => move(-1)} aria-label={`Previous ${mode}`}><ChevronLeft size={17} /></button>
            <button type="button" className="btn-ghost !px-2" onClick={() => setSelected(today())}>Today</button>
            <button type="button" className="btn-icon" onClick={() => move(1)} aria-label={`Next ${mode}`}><ChevronRight size={17} /></button>
          </div>
          <div role="group" aria-label="Calendar range" className="flex rounded-sm bg-slate-100 p-0.5">
            {(["month", "week", "day"] as Mode[]).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`h-8 rounded px-3 text-sm font-medium capitalize ${mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        {mode !== "day" && (
          <>
            <div className={`grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-400 ${mode === "week" ? "max-md:hidden" : ""}`}>
              {moment.weekdaysShort(true).map((name) => <span key={name} className="py-2">{name}</span>)}
            </div>
            <div className={`grid gap-px bg-slate-200 ${mode === "week" ? "grid-cols-1 md:grid-cols-7" : "grid-cols-7"}`}>
              {days.map((day) => {
                const key = day.format(DAY);
                const list = byDay.get(key) ?? [];
                const shown = mode === "week" ? list : list.slice(0, 3);
                const outside = mode === "month" && !day.isSame(date, "month");
                return (
                  <div key={key} onClick={() => setSelected(key)} className={`group min-w-0 cursor-pointer p-1 md:p-1.5 ${mode === "week" ? "min-h-[4rem] md:min-h-[20rem]" : "min-h-[3.5rem] md:min-h-[7rem]"} ${outside ? "bg-slate-50" : "bg-white"} ${key === selected ? "ring-2 ring-inset ring-emerald-400" : ""}`}>
                    <div className="flex items-center justify-between">
                      <button type="button" aria-label={`${day.format("D MMMM")}, ${list.length} tasks`} aria-pressed={key === selected} className={`flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1 text-xs font-medium ${key === today() ? "bg-emerald-700 text-white" : outside ? "text-slate-400" : "text-slate-700"}`}>
                        {mode === "week" ? <><span className="mr-1 md:hidden">{day.format("ddd")}</span>{day.date()}</> : day.date()}
                      </button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); onAdd(key); }} aria-label={`Add task on ${day.format("D MMMM")}`} className="hidden h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 focus:opacity-100 md:flex md:opacity-0 md:group-hover:opacity-100">
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className={`mt-1 flex-col gap-1 ${mode === "week" ? "flex" : "hidden md:flex"}`}>
                      {shown.map((task) => <Chip key={task._id} task={task} onOpen={() => edit(task)} />)}
                      {list.length > shown.length && <span className="px-1.5 text-xs text-slate-400">+{list.length - shown.length} more</span>}
                    </div>
                    {mode === "month" && list.length > 0 && (
                      <div className="mt-1 flex flex-wrap justify-center gap-0.5 md:hidden">
                        {list.slice(0, 4).map((task) => <span key={task._id} className={`h-1.5 w-1.5 rounded-full ${priorityOf(task.priority).dot}`} />)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* the chosen day in full */}
      <section>
        <h3 className="section-title mb-2">{date.format("dddd, D MMMM")} <span className="font-normal text-slate-400">· {dayTasks.length} due</span></h3>
        <TaskList tasks={dayTasks} onAdd={() => onAdd(selected)} empty={<EmptyState icon={CalendarDays} title="Nothing due this day" />} />
      </section>
    </div>
  );
}

export default CalendarView;
