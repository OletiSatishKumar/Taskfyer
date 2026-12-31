"use client";
import { appLink } from "@/utils/links";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import useNotifications from "@/hooks/useNotifications";
import { DAY, dueDay, isLate, priorities, sortTasks, statusOf, today } from "@/utils/tasks";
import { Task } from "@/utils/types";
import { Activity, AlarmClock, BarChart3, CalendarClock, CircleCheck, CircleDashed, CircleDot, Flag, ListTodo, LucideIcon, Plus, Sun, Users } from "lucide-react";
import { animate, useReducedMotion } from "framer-motion";
import moment from "moment";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { DueText } from "../ui/Badges";
import { EmptyState, Page, PageSkeleton } from "../ui/Page";
import TaskCheck from "../tasks/TaskCheck";

// counts up to the value
function CountUp({ value }: { value: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (still) return setShown(value);
    const run = animate(0, value, { duration: 0.8, ease: "easeOut", onUpdate: (n) => setShown(Math.round(n)) });
    return () => run.stop();
  }, [value, still]);
  return <>{shown}</>;
}

// full class names, so Tailwind can find them
const tones = {
  indigo: { tile: "bg-zinc-800", bar: "bg-zinc-800" },
  slate: { tile: "bg-slate-500", bar: "bg-slate-500" },
  blue: { tile: "bg-yellow-500", bar: "bg-yellow-500" },
  emerald: { tile: "bg-emerald-600", bar: "bg-emerald-500" },
  red: { tile: "bg-red-600", bar: "bg-red-500" },
};

function DashboardStatCard({ label, value, icon: Icon, tone, href, share }: { label: string; value: number; icon: LucideIcon; tone: keyof typeof tones; href: string; share: number }) {
  const color = tones[tone];
  return (
    <Link href={href} className="card lift group relative flex flex-col gap-3 overflow-hidden p-5">
      <span className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-slate-500">{label}</span>
        <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-sm text-white transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 ${color.tile}`}>
          <Icon size={18} />
        </span>
      </span>
      <span className="text-3xl font-bold tabular-nums text-slate-900"><CountUp value={value} /></span>
      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <span className={`grow block h-full rounded-full ${color.bar}`} style={{ width: `${share}%` }} />
      </span>
    </Link>
  );
}

function Panel({ title, icon: Icon, href, children }: { title: string; icon: LucideIcon; href?: string; children: React.ReactNode }) {
  return (
    <section className="card flex min-w-0 flex-col overflow-hidden transition-shadow duration-300 hover:shadow-lg hover:shadow-slate-200/70">
      <header className="flex h-14 flex-shrink-0 items-center gap-2.5 border-b border-slate-100 px-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-orange-50 text-orange-600">
          <Icon size={15} />
        </span>
        <h2 className="section-title mr-auto !text-base">{title}</h2>
        {href && <Link href={href} className="text-xs font-medium text-orange-600 hover:underline">View all</Link>}
      </header>
      {/* empty states sit in the middle, lists start at the top */}
      <div className="flex min-h-[12rem] flex-1 flex-col [&>div]:my-auto">{children}</div>
    </section>
  );
}

// the greeting, with the share of finished tasks drawn as a ring
function Hero({ title, note, percent, onAdd }: { title: string; note: string; percent: number; onAdd: () => void }) {
  return (
    <div className="hero relative isolate mb-4 flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-lg p-5 md:p-7">
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">{moment().format("dddd, D MMMM YYYY")}</p>
        <h1 className="mt-2 break-words text-3xl font-bold tracking-tight">
          {title} <span aria-hidden className="wave">👋</span>
        </h1>
        <p className="mt-1 text-sm text-white/80">{note}</p>
        <button type="button" className="btn-primary mt-4" onClick={onAdd}>
          <Plus size={16} /> Add task
        </button>
      </div>
      <div className="relative h-32 w-32 flex-shrink-0" role="img" aria-label={`${percent}% of tasks completed`}>
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={`${percent} 100`} opacity={percent ? 1 : 0} className="ring-draw transition-all duration-1000" />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums"><CountUp value={percent} />%</span>
          <span className="text-xs text-white/80">completed</span>
        </span>
      </div>
    </div>
  );
}

// tasks completed on each of the last seven days
function Week({ done }: { done: Task[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = moment().subtract(6 - i, "days");
    const day = date.format(DAY);
    return { day, name: date.format("ddd"), count: done.filter((t) => moment(t.updatedAt).format(DAY) === day).length };
  });
  const most = Math.max(1, ...days.map((d) => d.count));
  return (
    <ul className="flex min-h-[14rem] flex-1 items-stretch gap-2 p-4">
      {days.map(({ day, name, count }, i) => (
        <li key={day} className="flex flex-1 flex-col items-center gap-1.5" aria-label={`${moment(day, DAY).format("dddd")}: ${count} completed`}>
          <span aria-hidden className="text-xs tabular-nums text-slate-500">{count}</span>
          <span aria-hidden className="flex w-full flex-1 items-end overflow-hidden rounded-sm bg-slate-100">
            <span className="rise-bar block w-full rounded-t-sm bg-orange-600" style={{ height: `${(count / most) * 100}%`, animationDelay: `${0.3 + i * 0.07}s` }} />
          </span>
          <span aria-hidden className={`text-xs ${i === 6 ? "font-bold text-orange-600" : "text-slate-400"}`}>{name}</span>
        </li>
      ))}
    </ul>
  );
}

function Lines({ tasks, showDone }: { tasks: Task[]; showDone?: boolean }) {
  const { openModalForEdit } = useTasks();
  return (
    <ul className="stagger">
      {tasks.map((task) => (
        <li key={task._id} className="flex h-11 items-center gap-3 border-b border-slate-50 px-4 last:border-0 hover:bg-slate-50">
          <TaskCheck task={task} />
          <button type="button" onClick={() => openModalForEdit(task)} className={`min-w-0 flex-1 truncate text-left text-sm ${task.completed ? "text-slate-500" : "text-slate-900"}`}>
            {task.title}
          </button>
          {showDone ? <span className="flex-shrink-0 text-xs text-slate-400">{moment(task.updatedAt).fromNow()}</span> : <DueText task={task} />}
        </li>
      ))}
    </ul>
  );
}

function Overview() {
  const { tasks, loaded, openModalForAdd } = useTasks();
  const { user } = useUserContext();
  const { items } = useNotifications();

  if (!loaded) return <PageSkeleton />;

  const list: Task[] = tasks;
  const done = list.filter((t) => t.completed);
  const open = list.filter((t) => !t.completed);
  const late = list.filter(isLate);
  const dueToday = sortTasks(open.filter((t) => dueDay(t) === today()), "priority");
  const upcoming = sortTasks(open.filter((t) => dueDay(t) > today()), "due").slice(0, 5);
  const recent = [...done].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const percent = list.length ? Math.round((done.length / list.length) * 100) : 0;
  const weekAgo = moment().subtract(7, "days").format(DAY);
  const doneThisWeek = done.filter((t) => moment(t.updatedAt).format(DAY) > weekAgo).length;

  const hour = moment().hour();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const summary = !list.length
    ? "Add your first task from My Tasks."
    : [
        dueToday.length ? `${dueToday.length} due today` : "Nothing due today",
        late.length ? `${late.length} overdue` : "",
        `${doneThisWeek} completed in the last 7 days`,
      ].filter(Boolean).join(" · ");

  const share = (n: number) => (list.length ? Math.round((n / list.length) * 100) : 0);
  const stats = [
    { label: "Total Tasks", value: list.length, icon: ListTodo, tone: "indigo" as const, href: "/tasks", share: list.length ? 100 : 0 },
    { label: "To Do", value: list.filter((t) => statusOf(t) === "todo").length, icon: CircleDashed, tone: "slate" as const, href: "/pending" },
    { label: "In Progress", value: list.filter((t) => statusOf(t) === "progress").length, icon: CircleDot, tone: "blue" as const, href: "/in-progress" },
    { label: "Completed", value: done.length, icon: CircleCheck, tone: "emerald" as const, href: "/completed" },
    { label: "Overdue", value: late.length, icon: AlarmClock, tone: "red" as const, href: "/overdue" },
  ];

  return (
    <Page>
      <Hero title={`${greeting}, ${user.name?.split(" ")[0]}`} note={summary} percent={percent} onAdd={() => openModalForAdd()} />

      <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => <DashboardStatCard key={stat.label} {...stat} share={stat.share ?? share(stat.value)} />)}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="stagger flex min-w-0 flex-col gap-4 lg:col-span-2">
          <Panel icon={Sun} title={`Today's tasks (${dueToday.length})`} href="/tasks">
            {dueToday.length ? <Lines tasks={dueToday} /> : <EmptyState compact icon={Sun} title="Nothing due today" text="Enjoy the space, or pull something forward." />}
          </Panel>
          {late.length > 0 && (
            <Panel icon={AlarmClock} title={`Overdue (${late.length})`} href="/overdue">
              <Lines tasks={sortTasks(late, "due").slice(0, 5)} />
            </Panel>
          )}
          <Panel icon={CalendarClock} title="Upcoming deadlines" href="/calendar">
            {upcoming.length ? <Lines tasks={upcoming} /> : <EmptyState compact icon={CalendarClock} title="No upcoming deadlines" />}
          </Panel>
          <Panel icon={CircleCheck} title="Recently completed" href="/completed">
            {recent.length ? <Lines tasks={recent} showDone /> : <EmptyState compact icon={CircleCheck} title="Nothing completed yet" />}
          </Panel>
        </div>

        <div className="stagger flex min-w-0 flex-col gap-4 [&>section]:flex-1">
          <Panel title="Completed this week" icon={BarChart3}>
            <Week done={done} />
          </Panel>

          <Panel title="Open tasks by priority" icon={Flag}>
            <ul className="flex flex-1 flex-col gap-3 p-4">
              {priorities.map((p) => {
                const count = open.filter((t) => t.priority === p.id).length;
                const part = open.length ? Math.round((count / open.length) * 100) : 0;
                return (
                  <li key={p.id} className={`lift flex flex-1 flex-col justify-center gap-3 rounded-lg p-4 ${p.badge}`}>
                    <div className="flex items-center gap-3">
                      <span aria-hidden className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm text-white ${p.dot}`}>
                        <Flag size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{p.label} priority</span>
                        <span className="block text-xs text-slate-500">{part}% of open tasks</span>
                      </span>
                      <span className="text-3xl font-bold tabular-nums"><CountUp value={count} /></span>
                    </div>
                    <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-white">
                      <span className={`grow block h-full rounded-full ${p.dot}`} style={{ width: `${part}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {items.length > 0 && (
            <Panel title="Recent team activity" icon={Users}>
              <ul>
                {items.slice(0, 5).map((item) => (
                  <li key={item._id}>
                    <Link href={appLink(item.link)} className="flex gap-3 px-4 py-2.5 hover:bg-slate-50">
                      <Activity size={15} className="mt-0.5 flex-shrink-0 text-slate-400" />
                      <span className="min-w-0">
                        <span className="block break-words text-sm text-slate-700">{item.text}</span>
                        <span className="block text-xs text-slate-400">{moment(item.updatedAt).fromNow()}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </Page>
  );
}

export default Overview;
