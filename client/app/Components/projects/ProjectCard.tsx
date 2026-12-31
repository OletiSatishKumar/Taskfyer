import { TeamProject } from "@/hooks/useWorkspace";
import moment from "moment";
import Link from "next/link";
import React from "react";
import Avatar, { AvatarStack } from "../ui/Avatar";
import { progressOf } from "./progress";

export function ProjectProgress({ tasks }: { tasks: { completed: boolean }[] }) {
  const { done, total, percent } = progressOf(tasks);
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-slate-500">
        <span>{done} of {total} tasks done</span>
        <span className="font-semibold text-slate-700">{percent}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Project progress">
        <div className="grow h-full rounded-full bg-emerald-700" style={{ width: `${percent}%` }} />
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

  return (
    <Link href={`/projects/view?id=${project._id}`} className="card lift flex min-w-0 flex-col gap-2.5 p-3 hover:border-emerald-300">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-sm bg-emerald-50 text-base font-bold uppercase text-emerald-600">
          {project.name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold text-slate-900">{project.name}</h2>
          <p className="line-clamp-1 break-words text-sm text-slate-500">{project.description || "No description."}</p>
        </div>
      </div>
      <ProjectProgress tasks={project.tasks} />
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
          <Avatar name={owner?.name} size="xs" />
          <span className="truncate">{project.owner === userId ? "You own this" : owner?.name}</span>
        </span>
        <AvatarStack people={project.members} />
      </div>
      <p className="border-t border-slate-100 pt-2 text-xs text-slate-400">
        {active ? `Last task update ${moment(active).fromNow()}` : "No tasks yet"}
      </p>
    </Link>
  );
}

export default ProjectCard;
