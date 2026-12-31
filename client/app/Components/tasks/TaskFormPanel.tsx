"use client";
import useTaskActions from "@/hooks/useTaskActions";
import useWorkspace, { workspaceChanged } from "@/hooks/useWorkspace";
import { useTasks } from "@/context/taskContext";
import { API, errorMessage } from "@/utils/api";
import { DAY, Status, descriptionOf, dueDay, priorities, statusOf, statusPatch, statuses, today } from "@/utils/tasks";
import axios from "axios";
import { Loader2, Trash2 } from "lucide-react";
import moment from "moment";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useDialog } from "../ui/Dialogs";
import Overlay, { OverlayHeader } from "../ui/Overlay";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 last:border-0">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
      {children}
    </fieldset>
  );
}

// `source` is the task being edited, or the starting values of a new one
function Panel({ source }: { source: any }) {
  const { createTask, updateTask, closeModal } = useTasks();
  const { remove } = useTaskActions();
  const ask = useDialog();
  const { projects, loading } = useWorkspace();
  const editing = Boolean(source._id);

  const [initial] = useState(() => ({
    title: (source.title ?? "") as string,
    description: descriptionOf(source),
    priority: (source.priority ?? "medium") as string,
    status: statusOf(source) as Status,
    dueDate: editing ? dueDay(source) : ((source.dueDate ?? "") as string),
    projectId: (source.projectId ?? "") as string,
    assignee: (source.assignee?._id ?? source.assignee ?? "") as string,
  }));
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<typeof initial>) => setValues((now) => ({ ...now, ...patch }));
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const members = projects.find((p) => p._id === values.projectId)?.members ?? [];
  const titleError = touched && !values.title.trim() ? "Give the task a title." : "";

  const close = async () => {
    if (dirty && !(await ask({ title: "Discard changes?", text: "What you typed here has not been saved.", confirm: "Discard", danger: true }))) return;
    closeModal();
  };

  const save = async () => {
    const { projectId, assignee, status, ...fields } = values;
    const data = { ...fields, title: fields.title.trim(), ...statusPatch(status) };
    if (!projectId) {
      // the server needs a description, the form does not
      const personal = { ...data, description: data.description.trim() || "No description" };
      if (!editing) return createTask(personal);
      // an untouched date is left alone, so older tasks keep what they have
      const { dueDate, ...rest } = personal;
      return updateTask({ _id: source._id, ...rest, ...(dueDate !== initial.dueDate && { dueDate }) });
    }
    try {
      const base = `${API}/projects/${projectId}/tasks`;
      const body = { ...data, assignee, ...(source.messageId && { messageId: source.messageId }) };
      if (editing) await axios.patch(`${base}/${source._id}`, body);
      else await axios.post(base, body);
      workspaceChanged();
      toast.success(editing ? "Task saved" : "Task created");
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    }
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (!values.title.trim() || saving) return;
    setSaving(true);
    const ok = await save();
    if (ok) closeModal();
    else setSaving(false);
  };

  const quick = [
    { label: "Today", value: today() },
    { label: "Tomorrow", value: moment().add(1, "day").format(DAY) },
    { label: "Next week", value: moment().add(7, "days").format(DAY) },
    { label: "No date", value: "" },
  ];

  const heading = editing ? "Edit task" : source.messageId ? "Task from message" : "New task";

  return (
    <Overlay label={heading} variant="panel" onClose={close}>
      <OverlayHeader title={heading} note={values.projectId ? projects.find((p) => p._id === values.projectId)?.name : "Personal task"} onClose={close} />
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={submit}
        onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && submit()}
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Section title="Basic information">
            <label className="label">
              Task title
              <input className="input" data-autofocus maxLength={150} value={values.title} placeholder="What needs doing?" aria-invalid={Boolean(titleError)} onChange={(e) => set({ title: e.target.value })} onBlur={() => values.title && setTouched(true)} />
              {titleError && <span role="alert" className="text-xs font-normal text-red-600">{titleError}</span>}
            </label>
            <label className="label">
              Description
              <textarea className="input resize-y" rows={4} maxLength={2000} value={values.description} placeholder="Add a few details (optional)" onChange={(e) => set({ description: e.target.value })} />
            </label>
          </Section>

          <Section title="Task details">
            <div className="grid grid-cols-2 gap-3">
              <label className="label">
                Priority
                <select className="input" value={values.priority} onChange={(e) => set({ priority: e.target.value })}>
                  {priorities.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
              <label className="label">
                Status
                <select className="input" value={values.status} onChange={(e) => set({ status: e.target.value as Status })}>
                  {statuses.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
            </div>
            <label className="label">
              Due date
              <input className="input" type="date" value={values.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quick.map((choice) => (
                <button key={choice.label} type="button" aria-pressed={values.dueDate === choice.value} onClick={() => set({ dueDate: choice.value })} className={`h-7 rounded-full border px-3 text-xs font-medium ${values.dueDate === choice.value ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                  {choice.label}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Project and assignment">
            <label className="label">
              Project
              {/* a task cannot move between projects once it exists */}
              <select className="input disabled:bg-slate-50 disabled:text-slate-500" value={values.projectId} disabled={editing || Boolean(source.messageId)} onChange={(e) => set({ projectId: e.target.value, assignee: "" })}>
                <option value="">Personal (only you)</option>
                {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                {values.projectId && loading && <option value={values.projectId}>Loading…</option>}
              </select>
            </label>
            {values.projectId && (
              <label className="label">
                Assignee
                <select className="input" value={values.assignee} onChange={(e) => set({ assignee: e.target.value })}>
                  <option value="">Unassigned</option>
                  {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                  {values.assignee && !members.some((m) => m._id === values.assignee) && <option value={values.assignee}>{source.assignee?.name ?? "Loading…"}</option>}
                </select>
              </label>
            )}
          </Section>
        </div>

        <div className="flex flex-shrink-0 items-center justify-end gap-2 border-t border-slate-200 px-5 py-3">
          {editing && (
            <button type="button" className="btn-ghost mr-auto !text-red-600 hover:!bg-red-50" onClick={async () => (await remove(source)) && closeModal()}>
              <Trash2 size={16} /> Delete
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Loader2 size={15} className="animate-spin" />}
            {editing ? "Save task" : "Create task"}
          </button>
        </div>
      </form>
    </Overlay>
  );
}

function TaskFormPanel() {
  const { editor } = useTasks();
  return editor ? <Panel key={editor._id ?? "new"} source={editor} /> : null;
}

export default TaskFormPanel;
