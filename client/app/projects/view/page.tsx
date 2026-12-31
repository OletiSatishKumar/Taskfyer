"use client";
import ChatWorkspace from "@/app/Components/projects/ChatWorkspace";
import TeamBoard from "@/app/Components/projects/TeamBoard";
import TeamPanel from "@/app/Components/projects/TeamPanel";
import { AvatarStack } from "@/app/Components/ui/Avatar";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { PageSkeleton } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useEvents } from "@/context/eventsContext";
import { useUserContext } from "@/context/userContext";
import { API, errorMessage } from "@/utils/api";
import { Project } from "@/utils/types";
import axios from "axios";
import { Columns3, Hash, Settings, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  projectId: string;
  initialView?: string;
  task?: string;
}

const tabs = [
  { id: "tasks", label: "Board", icon: Columns3 },
  { id: "channels", label: "Channels", icon: Hash },
  { id: "team", label: "Team", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

function Workspace({ projectId, initialView, task }: Props) {
  const userId: string = useUserContext().user._id;
  const router = useRouter();
  const listen = useEvents();
  const ask = useDialog();

  const [project, setProject] = useState<Project | null>(null);
  // a tab name, or a channel id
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

  const channel = project.channels.find((c) => c._id === view);
  const tab = tabs.some((t) => t.id === view) ? view : "channels";
  const inviteLink = project.inviteToken ? `${window.location.origin}/join?token=${project.inviteToken}` : "";

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const openTab = (id: string) => {
    // wide screens start in the first channel; phones start on the list
    const first = project.channels.find((c) => c.type !== "dm")?._id;
    setView(id === "channels" && first && window.matchMedia("(min-width: 768px)").matches ? first : id);
  };

  const copyInvite = () =>
    run(async () => {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("Invite link copied");
    });

  const openDirect = (memberId: string) =>
    run(async () => {
      const res = await axios.post(`${base}/dms`, { userId: memberId });
      await load();
      setView(res.data._id);
    });

  const answer = (memberId: string, approve: boolean) =>
    run(async () => {
      await axios.post(`${base}/requests/${memberId}`, { approve });
      await load();
    });

  const resetInvite = async () => {
    if (!(await ask({ title: "Reset the invite link?", text: "The old link will stop working.", confirm: "Reset link" }))) return;
    run(async () => {
      await axios.post(`${base}/invite/reset`);
      await load();
      toast.success("New invite link created");
    });
  };

  const remove = async (memberId: string, title: string, confirm: string) => {
    if (!(await ask({ title, confirm, danger: true }))) return;
    run(async () => {
      await axios.delete(`${base}/members/${memberId}`);
      if (memberId === userId) router.push("/projects");
      else await load();
    });
  };

  const deleteProject = async () => {
    if (!(await ask({ title: `Delete "${project.name}"?`, text: "All its tasks, messages and files are deleted with it.", confirm: "Delete project", danger: true }))) return;
    run(async () => {
      await axios.delete(base);
      router.push("/projects");
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-shrink-0 border-b border-slate-200 bg-white px-4 pt-4 md:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-sm bg-indigo-50 text-base font-bold uppercase text-indigo-600">{project.name.charAt(0)}</span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold">{project.name}</h1>
            {project.description && <p className="truncate text-sm text-slate-500">{project.description}</p>}
          </div>
          <span className="hidden sm:block"><AvatarStack people={project.members} max={5} /></span>
        </div>
        <nav aria-label="Project" className="mt-3 flex overflow-x-auto sm:gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => openTab(id)} aria-current={tab === id ? "page" : undefined} className={`-mb-px flex h-10 flex-shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-sm sm:gap-2 sm:px-3 font-medium ${tab === id ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-900"}`}>
              <Icon size={15} className="hidden sm:block" /> {label}
              {id === "team" && project.requests.length > 0 && <span className="badge !h-4 bg-amber-500 !px-1.5 text-white">{project.requests.length}</span>}
            </button>
          ))}
        </nav>
      </div>

      {tab === "channels" ? (
        <div className="min-h-0 flex-1 p-3 md:p-4">
          <ChatWorkspace projects={[project]} selected={channel?._id ?? ""} onSelect={(id) => setView(id || "channels")} onChange={load} />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-8">
          {tab === "tasks" && <TeamBoard project={project} userId={userId} highlight={task} />}
          {tab === "team" && (
            <TeamPanel project={project} inviteLink={inviteLink} onAnswer={answer} onMessage={openDirect} onCopy={copyInvite} onRemove={(id, name) => remove(id, `Remove ${name} from this project?`, "Remove")} />
          )}
          {tab === "settings" && (
            <div className="flex max-w-3xl flex-col gap-4">
              {project.isOwner ? (
                <>
                  <section className="card flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="section-title">Reset invite link</h2>
                      <p className="text-sm text-slate-500">Stops the current link from working and makes a new one.</p>
                    </div>
                    <button type="button" className="btn-secondary" onClick={resetInvite}>Reset link</button>
                  </section>
                  <section className="card flex flex-wrap items-center gap-3 !border-red-200 p-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="section-title">Delete project</h2>
                      <p className="text-sm text-slate-500">Removes the project, its tasks, messages and files for everyone.</p>
                    </div>
                    <button type="button" className="btn-danger" onClick={deleteProject}>Delete project</button>
                  </section>
                </>
              ) : (
                <section className="card flex flex-wrap items-center gap-3 !border-red-200 p-4">
                  <div className="min-w-0 flex-1">
                    <h2 className="section-title">Leave project</h2>
                    <p className="text-sm text-slate-500">You will need a new invitation to come back.</p>
                  </div>
                  <button type="button" className="btn-danger" onClick={() => remove(userId, "Leave this project?", "Leave")}>Leave project</button>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProjectRoute() {
  const params = useSearchParams();
  const router = useRouter();
  const projectId = params.get("id") ?? "";

  useEffect(() => {
    if (!projectId) router.replace("/projects");
  }, [projectId, router]);

  if (!projectId) return null;

  return (
    <Protected>
      <Workspace key={projectId} projectId={projectId} initialView={params.get("view") ?? undefined} task={params.get("task") ?? undefined} />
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
