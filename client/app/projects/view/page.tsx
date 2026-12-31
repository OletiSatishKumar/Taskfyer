"use client";
import TeamBoard from "@/app/Components/projects/TeamBoard";
import TeamPanel from "@/app/Components/projects/TeamPanel";
import { AvatarStack } from "@/app/Components/ui/Avatar";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { PageSkeleton } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useEvents } from "@/context/eventsContext";
import { useUserContext } from "@/context/userContext";
import { workspaceChanged } from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import { Project } from "@/utils/types";
import axios from "axios";
import { motion } from "framer-motion";
import { Columns3, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  projectId: string;
  initialView?: string;
  task?: string;
}

const tabs = [
  { id: "tasks", label: "Tasks", icon: Columns3 },
  { id: "team", label: "People", icon: Users },
];

function Workspace({ projectId, initialView, task }: Props) {
  const userId: string = useUserContext().user._id;
  const router = useRouter();
  const listen = useEvents();
  const ask = useDialog();

  const [project, setProject] = useState<Project | null>(null);
  const [view, setView] = useState(initialView ?? "tasks");
  const base = `${API}/projects/${projectId}`;

  // a clicked notification can change the view of an open page
  useEffect(() => {
    if (initialView) setView(initialView);
  }, [initialView, task]);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(base);
      setProject(res.data);
    } catch (error: any) {
      toast.error(errorMessage(error));
      if (error.response?.status === 404) router.push("/projects");
    }
  }, [base, router]);

  useEffect(() => {
    load();
    return listen((event) => {
      if (event.type === "connected" || (event.type === "project" && event.projectId === projectId)) load();
    });
  }, [projectId, load, listen]);

  if (!project) return <PageSkeleton />;

  const tab = view === "team" ? "team" : "tasks";

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const invite = async (name: string, email: string) => {
    try {
      const res = await axios.post(`${base}/invite`, { name, email });
      toast.success(res.data.message);
      await load();
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const openDirect = (memberId: string) =>
    run(async () => {
      const res = await axios.post(`${base}/dms`, { userId: memberId });
      workspaceChanged();
      router.push(`/messages?channel=${res.data._id}`);
    });

  const answer = (memberId: string, approve: boolean) =>
    run(async () => {
      await axios.post(`${base}/requests/${memberId}`, { approve });
      await load();
    });

  const remove = async (memberId: string, title: string, confirm: string) => {
    if (!(await ask({ title, confirm, danger: true }))) return;
    run(async () => {
      await axios.delete(`${base}/members/${memberId}`);
      if (memberId === userId) router.push("/projects");
      else await load();
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="flex-shrink-0 px-3 pt-3 md:px-4 md:pt-4">
        <div className="hero flex items-center gap-4 rounded-lg p-5">
          <span className="bob flex h-12 w-12 flex-shrink-0 items-center justify-center rounded bg-orange-500 text-xl font-bold uppercase text-white">{project.name.charAt(0)}</span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold tracking-tight">{project.name}</h1>
            {project.description && <p className="truncate text-sm text-white/80">{project.description}</p>}
          </div>
          <span className="hidden sm:block"><AvatarStack people={project.members} max={5} /></span>
        </div>

        <nav aria-label="Project" className="card mt-3 flex gap-1 overflow-x-auto overflow-y-hidden !rounded-full p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setView(id)} aria-current={tab === id ? "page" : undefined} className={`relative isolate flex h-9 flex-shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors sm:px-4 ${tab === id ? "text-white" : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"}`}>
            {tab === id && <motion.span layoutId="project-tab" aria-hidden className="absolute inset-0 -z-10 rounded-full bg-orange-600" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
            <Icon size={16} className="hidden sm:block" /> {label}
            {id === "team" && project.requests.length > 0 && <span className="badge !h-4 bg-amber-500 !px-1.5 text-white">{project.requests.length}</span>}
          </button>
        ))}
        </nav>
      </div>

      <div className="flex-shrink-0 px-3 py-3 md:px-4">
        {tab === "tasks" && <TeamBoard project={project} userId={userId} highlight={task} />}
        {tab === "team" && (
          <TeamPanel project={project} onInvite={invite} onAnswer={answer} onMessage={openDirect} onRemove={(id, name) => remove(id, `Remove ${name} from this project?`, "Remove")} />
        )}
      </div>
    </div>
  );
}

function ProjectRoute() {
  const params = useSearchParams();
  const router = useRouter();
  const projectId = params.get("id") ?? "";

  const view = params.get("view") ?? undefined;
  // chat lives on the Messages page; older links point at a channel here
  const chat = view !== undefined && !tabs.some((t) => t.id === view);

  useEffect(() => {
    if (!projectId) router.replace("/projects");
    else if (chat) router.replace(view === "channels" ? "/messages" : `/messages?channel=${view}`);
  }, [projectId, chat, view, router]);

  if (!projectId || chat) return null;

  return (
    <Protected>
      <Workspace key={projectId} projectId={projectId} initialView={view} task={params.get("task") ?? undefined} />
    </Protected>
  );
}

export default function ProjectPage() {
  return (
    <Suspense>
      <ProjectRoute />
    </Suspense>
  );
}
