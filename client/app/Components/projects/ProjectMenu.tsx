"use client";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { TeamProject, workspaceChanged } from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import axios from "axios";
import { Loader2, LogOut, MoreVertical, Pencil, Trash2 } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import Menu, { MenuItem } from "../ui/Menu";
import Overlay, { OverlayHeader } from "../ui/Overlay";

function EditProject({ project, onClose }: { project: TeamProject; onClose: () => void }) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await axios.patch(`${API}/projects/${project._id}`, { name, description });
      workspaceChanged();
      toast.success("Project saved");
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <Overlay label="Edit project" onClose={onClose}>
      <OverlayHeader title="Edit project" note={project.name} onClose={onClose} />
      <form className="flex flex-col gap-4 p-5" onSubmit={save}>
        <label className="label">
          Project name
          <input className="input" data-autofocus required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="label">
          Description
          <textarea className="input resize-none" rows={4} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving || !name.trim()}>
            {saving && <Loader2 size={15} className="animate-spin" />} Save changes
          </button>
        </div>
      </form>
    </Overlay>
  );
}

// the owner can edit or delete a project; everyone else can leave it
function ProjectMenu({ project, userId }: { project: TeamProject; userId: string }) {
  const ask = useDialog();
  const [editing, setEditing] = useState(false);

  const run = async (request: () => Promise<unknown>, done: string) => {
    try {
      await request();
      workspaceChanged();
      toast.success(done);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const remove = async () => {
    if (!(await ask({ title: `Delete "${project.name}"?`, text: "All its tasks, messages and files are deleted with it.", confirm: "Delete project", danger: true }))) return;
    run(() => axios.delete(`${API}/projects/${project._id}`), "Project deleted");
  };

  const leave = async () => {
    if (!(await ask({ title: `Leave "${project.name}"?`, text: "You will need a new invitation to come back.", confirm: "Leave", danger: true }))) return;
    run(() => axios.delete(`${API}/projects/${project._id}/members/${userId}`), "You left the project");
  };

  const items: MenuItem[] =
    project.owner === userId
      ? [
          { label: "Edit", icon: <Pencil size={15} />, onSelect: () => setEditing(true) },
          { label: "Delete", icon: <Trash2 size={15} />, danger: true, onSelect: remove },
        ]
      : [{ label: "Leave project", icon: <LogOut size={15} />, danger: true, onSelect: leave }];

  return (
    <>
      <Menu label={`Options for ${project.name}`} items={items} trigger={<MoreVertical size={18} />} className="btn-icon !text-white hover:!bg-white/15" />
      {editing && <EditProject project={project} onClose={() => setEditing(false)} />}
    </>
  );
}

export default ProjectMenu;
