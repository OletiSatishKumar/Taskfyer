import { priorityOf, statusMeta, dueDay, dueLabel, isLate, today } from "@/utils/tasks";
import { CalendarDays } from "lucide-react";
import React from "react";

export function PriorityBadge({ priority }: { priority: string }) {
  const meta = priorityOf(priority);
  return (
    <span className={`badge ${meta.badge}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function StatusBadge({ task }: { task: { completed?: boolean; status?: string } }) {
  const meta = statusMeta(task);
  return <span className={`badge ${meta.badge}`}>{meta.label}</span>;
}

export function DueText({ task }: { task: { dueDate?: string | null; createdAt?: string; completed?: boolean } }) {
  const day = dueDay(task);
  if (!day) return null;
  const tone = isLate(task) ? "text-red-600" : day === today() && !task.completed ? "text-emerald-600" : "text-slate-500";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium ${tone}`}>
      <CalendarDays size={13} aria-hidden />
      {dueLabel(day)}
    </span>
  );
}
