"use client";
import { useUserContext } from "@/context/userContext";
import { Project } from "@/utils/types";
import { MessageSquare, Send } from "lucide-react";
import React from "react";
import Avatar from "../ui/Avatar";

interface Props {
  project: Project;
  onInvite: (name: string, email: string) => Promise<boolean>;
  onAnswer: (memberId: string, approve: boolean) => void;
  onMessage: (memberId: string) => void;
  onRemove: (memberId: string, name: string) => void;
}

function TeamPanel({ project, onInvite, onAnswer, onMessage, onRemove }: Props) {
  const userId: string = useUserContext().user._id;
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (await onInvite(name.trim(), email.trim())) {
      setName("");
      setEmail("");
    }
    setBusy(false);
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {project.requests.length > 0 && (
        <section className="card !border-amber-200">
          <h2 className="section-title border-b border-amber-100 bg-amber-50 px-4 py-2.5">Waiting to join ({project.requests.length})</h2>
          <ul>
            {project.requests.map((person) => (
              <li key={person._id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-0">
                <Avatar name={person.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{person.name}</p>
                  <p className="truncate text-xs text-slate-500">{person.email}</p>
                </div>
                <button type="button" className="btn-secondary !h-8" onClick={() => onAnswer(person._id, false)}>Decline</button>
                <button type="button" className="btn-primary !h-8" onClick={() => onAnswer(person._id, true)}>Approve</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2 className="section-title border-b border-slate-100 px-4 py-3">Members ({project.members.length})</h2>
        <ul>
          {project.members.map((m) => (
            <li key={m._id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-0">
              <Avatar name={m.name} />
              <div className="min-w-[10rem] flex-1">
                <p className="truncate text-sm font-medium">{m.name}{m._id === userId && <span className="font-normal text-slate-400"> (you)</span>}</p>
                <p className="truncate text-xs text-slate-500">{m.email}</p>
              </div>
              <span className={`badge ${m._id === project.owner ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{m._id === project.owner ? "Owner" : "Member"}</span>
              {m._id !== userId && (
                <button type="button" className="btn-icon" onClick={() => onMessage(m._id)} aria-label={`Send ${m.name} a private message`} title="Private message">
                  <MessageSquare size={16} />
                </button>
              )}
              {project.isOwner && m._id !== userId && (
                <button type="button" className="btn-ghost !h-8 !text-red-600 hover:!bg-red-50" onClick={() => onRemove(m._id, m.name)}>Remove</button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {project.isOwner && (
        <section className="card p-4">
          <h2 className="section-title">Invite people</h2>
          <p className="mb-3 text-sm text-slate-500">We&apos;ll email them an invitation. New people also get a temporary password.</p>
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={invite}>
            <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" className="input" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" className="input" />
            <button type="submit" className="btn-primary" disabled={busy}><Send size={15} /> {busy ? "Sending…" : "Send invite"}</button>
          </form>
        </section>
      )}
    </div>
  );
}

export default TeamPanel;
