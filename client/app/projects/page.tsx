"use client";
import ProjectCard, { lastActivity } from "@/app/Components/projects/ProjectCard";
import { progressOf } from "@/app/Components/projects/progress";
import Overlay, { OverlayHeader } from "@/app/Components/ui/Overlay";
import { EmptyState, Page, PageHeader, Skeleton } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useUserContext } from "@/context/userContext";
import useWorkspace from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import axios from "axios";
import { FolderKanban, Loader2, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import toast from "react-hot-toast";

function NewProject({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await axios.post(`${API}/projects`, { name, description });
      router.push(`/projects/view?id=${res.data._id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <Overlay label="New project" onClose={onClose}>
      <OverlayHeader title="New project" note="Boards, chat and invite links" onClose={onClose} />
      <form className="flex flex-col gap-4 p-5" onSubmit={create}>
        <label className="label">
          Project name
          <input className="input" data-autofocus required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Website launch" />
        </label>
        <label className="label">
          Description
          <textarea className="input resize-none" rows={4} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is it about? (optional)" />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving || !name.trim()}>
            {saving && <Loader2 size={15} className="animate-spin" />} Create project
          </button>
        </div>
      </form>
    </Overlay>
  );
}

function Projects() {
  const userId: string = useUserContext().user._id;
  const { projects, loading, error, reload } = useWorkspace();
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  const q = query.trim().toLowerCase();
  const shown = projects
    .filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q))
    .filter((p) => filter === "all" || (filter === "owned") === (p.owner === userId));
  // the server already sends the newest first
  if (sort === "name") shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "progress") shown.sort((a, b) => progressOf(b.tasks).percent - progressOf(a.tasks).percent);
  if (sort === "activity") shown.sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));

  return (
    <Page>
      <PageHeader title="Projects" note={loading ? "Loading…" : `${projects.length} project${projects.length === 1 ? "" : "s"}`}>
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <Plus size={16} /> New project
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" type="search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="input !w-auto" aria-label="Filter projects" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All projects</option>
          <option value="owned">Owned by me</option>
          <option value="joined">Shared with me</option>
        </select>
        <select className="input !w-auto" aria-label="Sort projects" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Sort: Newest</option>
          <option value="activity">Sort: Recent activity</option>
          <option value="name">Sort: Name</option>
          <option value="progress">Sort: Progress</option>
        </select>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-52" /><Skeleton className="h-52" /><Skeleton className="h-52" /></div>
      ) : error ? (
        <div className="card">
          <EmptyState icon={FolderKanban} title="Could not load projects" text={error}>
            <button type="button" className="btn-secondary" onClick={reload}>Try again</button>
          </EmptyState>
        </div>
      ) : shown.length === 0 ? (
        <div className="card">
          <EmptyState icon={FolderKanban} title={projects.length ? "No projects match" : "No projects yet"} text={projects.length ? "Try another search or filter." : "Start one and invite your team with a link."}>
            {!projects.length && <button type="button" className="btn-primary" onClick={() => setAdding(true)}>New project</button>}
          </EmptyState>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((project) => <ProjectCard key={project._id} project={project} userId={userId} />)}
        </div>
      )}

      {adding && <NewProject onClose={() => setAdding(false)} />}
    </Page>
  );
}

export default function ProjectsPage() {
  return (
    <Protected>
      <Projects />
    </Protected>
  );
}
