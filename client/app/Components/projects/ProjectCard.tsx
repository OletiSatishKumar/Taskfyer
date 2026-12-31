import { TeamProject } from "@/hooks/useWorkspace";
import { statusOf } from "@/utils/tasks";
import { ArrowRight } from "lucide-react";
import moment from "moment";
import Link from "next/link";
import React from "react";
import { AvatarStack } from "../ui/Avatar";
import { progressOf } from "./progress";
import ProjectMenu from "./ProjectMenu";

export function ProjectProgress({ tasks }: { tasks: { completed: boolean }[] }) {
  const { done, total, percent } = progressOf(tasks);
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-slate-500">
        <span>{done} of {total} tasks done</span>
        <span className="font-semibold text-slate-700">{percent}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Project progress">
        <div className="grow h-full rounded-full bg-orange-600" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

// newest change to a task, as far as the project's data says
export const lastActivity = (project: TeamProject) =>
  project.tasks.map((t) => t.updatedAt ?? t.createdAt ?? "").sort().pop() ?? "";

function ProjectCard({ project, userId }: { project: TeamProject; userId: string }) {
  const owner = project.members.find((m) => m._id === project.owner);
  const active = lastActivity(project);
  const counts = [
    { label: "To do", value: project.tasks.filter((t) => statusOf(t) === "todo").length, tone: "bg-slate-100 text-slate-700" },
    { label: "In progress", value: project.tasks.filter((t) => statusOf(t) === "progress").length, tone: "bg-yellow-50 text-yellow-800" },
    { label: "Done", value: progressOf(project.tasks).done, tone: "bg-emerald-50 text-emerald-700" },
  ];

  // the title's link is stretched over the card, so the menu can sit on top without being inside a link
  return (
    <article className="card lift group relative flex min-w-0 flex-col overflow-hidden hover:border-orange-300">
      <div className="h-20 bg-[#521735] px-5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">{project.owner === userId ? "Owner" : "Member"}</span>
          <span className="relative z-10 -mr-2">
            <ProjectMenu project={project} userId={userId} />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 pb-4">
        <div>
          <span className="relative -mt-7 flex h-14 w-14 items-center justify-center rounded-lg bg-orange-500 text-2xl font-bold uppercase text-white ring-4 ring-white transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
            {project.name.charAt(0)}
          </span>
          <h2 className="mt-3 truncate text-lg font-bold text-slate-900">
            <Link href={`/projects/view?id=${project._id}`} className="outline-none after:absolute after:inset-0 focus-visible:underline">
              {project.name}
            </Link>
          </h2>
          <p className="line-clamp-2 min-h-[2.5rem] break-words text-sm text-slate-500">{project.description || "No description."}</p>
        </div>

        <dl className="grid grid-cols-3 gap-2">
          {counts.map((item) => (
            <div key={item.label} className={`flex flex-col-reverse items-center rounded-sm py-2 ${item.tone}`}>
              <dt className="text-xs">{item.label}</dt>
              <dd className="text-xl font-bold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>

        <ProjectProgress tasks={project.tasks} />

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <AvatarStack people={project.members} />
          <span className="flex items-center gap-1 text-sm font-semibold text-orange-600">
            Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-1.5" />
          </span>
        </div>
        <p className="-mt-2 truncate text-xs text-slate-400">
          {project.owner === userId ? "You own this" : `Owned by ${owner?.name ?? "someone else"}`} · {active ? `updated ${moment(active).fromNow()}` : "no tasks yet"}
        </p>
      </div>
    </article>
  );
}

export default ProjectCard;
