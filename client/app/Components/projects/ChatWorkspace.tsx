"use client";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { useUserContext } from "@/context/userContext";
import { workspaceChanged } from "@/hooks/useWorkspace";
import { API, errorMessage } from "@/utils/api";
import { Channel, Project } from "@/utils/types";
import axios from "axios";
import { ChevronLeft, Hash, MessageSquare, Plus } from "lucide-react";
import React from "react";
import toast from "react-hot-toast";
import Avatar from "../ui/Avatar";
import { EmptyState } from "../ui/Page";
import Chat from "./Chat";

interface Props {
  projects: Project[];
  selected: string; // channel id, or "" for none yet
  onSelect: (channelId: string) => void;
  // reload the projects, after a channel or private chat was made
  onChange: () => Promise<unknown>;
  showNames?: boolean;
}

// channel list on the left, the conversation on the right; one at a time on phones
function ChatWorkspace({ projects, selected, onSelect, onChange, showNames }: Props) {
  const userId: string | undefined = useUserContext().user._id;
  const ask = useDialog();

  const project = projects.find((p) => p.channels.some((c) => c._id === selected));
  const channel = project?.channels.find((c) => c._id === selected);

  const titleOf = (p: Project, c: Channel) => {
    if (c.type !== "dm") return c.name;
    return p.members.find((m) => m._id !== userId && c.participants?.includes(m._id))?.name ?? "Former member";
  };

  const open = async (request: () => Promise<{ data: { _id: string } }>) => {
    try {
      const res = await request();
      await onChange();
      workspaceChanged();
      onSelect(res.data._id);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const addChannel = async (p: Project) => {
    const name = await ask({ title: "New channel", text: `Everyone in ${p.name} can read it.`, confirm: "Create channel", input: { label: "Channel name", placeholder: "design" } });
    if (name) open(() => axios.post(`${API}/projects/${p._id}/channels`, { name }));
  };

  const row = (active: boolean) =>
    `flex h-9 w-full items-center gap-2.5 rounded-sm px-2 text-left text-sm ${active ? "bg-emerald-100/70 font-medium text-emerald-700" : "text-slate-600 hover:bg-slate-200/60"}`;

  return (
    <div className="card flex h-full min-h-0 overflow-hidden">
      <nav aria-label="Conversations" className={`min-h-0 w-full flex-col gap-4 overflow-y-auto border-slate-200 bg-slate-50 p-3 md:flex md:w-60 md:flex-shrink-0 md:border-r ${channel ? "hidden" : "flex"}`}>
        {projects.map((p) => (
          <div key={p._id} className="flex flex-col gap-0.5">
            {showNames && <p className="truncate px-2 pb-1 text-sm font-semibold">{p.name}</p>}
            <div className="flex items-center justify-between px-2 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-400">
              Channels
              <button type="button" className="btn-icon !h-6 !w-6" onClick={() => addChannel(p)} aria-label={`Add channel to ${p.name}`}>
                <Plus size={14} />
              </button>
            </div>
            {p.channels.filter((c) => c.type !== "dm").map((c) => (
              <button key={c._id} type="button" className={row(c._id === selected)} onClick={() => onSelect(c._id)}>
                <Hash size={15} className="flex-shrink-0 opacity-60" />
                <span className="truncate">{c.name}</span>
              </button>
            ))}
            {p.members.length > 1 && <p className="px-2 pb-1 pt-2 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-400">Direct messages</p>}
            {p.members.filter((m) => m._id !== userId).map((m) => {
              const dm = p.channels.find((c) => c.type === "dm" && c.participants?.includes(m._id));
              return (
                <button key={m._id} type="button" className={row(Boolean(dm) && dm!._id === selected)} onClick={() => (dm ? onSelect(dm._id) : open(() => axios.post(`${API}/projects/${p._id}/dms`, { userId: m._id })))}>
                  <Avatar name={m.name} size="xs" />
                  <span className="truncate">{m.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={`min-h-0 min-w-0 flex-1 ${channel ? "" : "hidden md:block"}`}>
        {project && channel ? (
          <Chat
            key={channel._id}
            project={project}
            channel={channel}
            title={titleOf(project, channel)}
            onBack={
              <button type="button" className="btn-icon -ml-2 md:hidden" onClick={() => onSelect("")} aria-label="Back to conversations">
                <ChevronLeft size={18} />
              </button>
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <EmptyState icon={MessageSquare} title="Pick a conversation" text="Choose a channel or a person on the left." />
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatWorkspace;
