import moment from "moment";
import { Task } from "./types";

export type Status = "todo" | "progress" | "done";
export type Priority = "low" | "medium" | "high";

export const statuses: { id: Status; label: string; badge: string; dot: string }[] = [
  { id: "todo", label: "To Do", badge: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  { id: "progress", label: "In Progress", badge: "bg-yellow-50 text-yellow-800", dot: "bg-yellow-500" },
  { id: "done", label: "Completed", badge: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
];

export const priorities: { id: Priority; label: string; badge: string; dot: string; ring: string }[] = [
  { id: "high", label: "High", badge: "bg-red-50 text-red-700", dot: "bg-red-500", ring: "border-red-500 bg-red-50" },
  { id: "medium", label: "Medium", badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500", ring: "border-amber-500 bg-amber-50" },
  { id: "low", label: "Low", badge: "bg-teal-50 text-teal-700", dot: "bg-teal-500", ring: "border-slate-300 bg-white" },
];

export const priorityOf = (priority?: string) => priorities.find((p) => p.id === priority) ?? priorities[2];
export const priorityRank = (priority?: string) => priorities.findIndex((p) => p.id === priorityOf(priority).id);

export const statusOf = (task: { completed?: boolean; status?: string }): Status =>
  task.completed ? "done" : task.status === "in_progress" ? "progress" : "todo";

export const statusMeta = (task: { completed?: boolean; status?: string }) =>
  statuses.find((s) => s.id === statusOf(task))!;

// what has to be saved to put a task in a status
export const statusPatch = (status: Status) =>
  status === "done"
    ? { completed: true }
    : { completed: false, status: status === "progress" ? "in_progress" : "active" };

export const DAY = "YYYY-MM-DD";
export const today = () => moment().format(DAY);

// older tasks were saved with their creation time as a due date: that is not a chosen date
export const hasDueDate = (task: { dueDate?: string | null; createdAt?: string }) =>
  Boolean(task.dueDate) &&
  !(task.createdAt && Math.abs(moment(task.dueDate).diff(task.createdAt)) < 60000);

// the calendar day a task is due on, or "" when there is none
export const dueDay = (task: { dueDate?: string | null; createdAt?: string }) =>
  hasDueDate(task) ? String(task.dueDate).slice(0, 10) : "";

export const isLate = (task: { dueDate?: string | null; createdAt?: string; completed?: boolean }) =>
  !task.completed && dueDay(task) !== "" && dueDay(task) < today();

export const dueLabel = (day: string) => {
  const diff = moment(day, DAY).diff(moment().startOf("day"), "days");
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1 && diff < 7) return moment(day, DAY).format("dddd");
  return moment(day, DAY).format(moment(day, DAY).isSame(moment(), "year") ? "D MMM" : "D MMM YYYY");
};

export const descriptionOf = (task: { description?: string }) =>
  task.description && task.description !== "No description" ? task.description : "";

export const overdueTasks = (tasks: Task[]) => tasks.filter(isLate);

export type SortKey = "due" | "priority" | "newest" | "title";

export const sortTasks = <T extends Task>(tasks: T[], key: SortKey) =>
  [...tasks].sort((a, b) => {
    if (key === "title") return a.title.localeCompare(b.title);
    if (key === "newest") return String(b.createdAt).localeCompare(String(a.createdAt));
    if (key === "priority") return priorityRank(a.priority) - priorityRank(b.priority);
    // no date goes last
    return (dueDay(a) || "9999").localeCompare(dueDay(b) || "9999") || priorityRank(a.priority) - priorityRank(b.priority);
  });
