"use client";
import { useEvents } from "@/context/eventsContext";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import { API, errorMessage } from "@/utils/api";
import { Channel, Message, Project } from "@/utils/types";
import axios from "axios";
import { CheckCircle2, FileText, Hash, Loader2, Lock, MessageSquare, Paperclip, Send, SquarePlus } from "lucide-react";
import moment from "moment";
import React, { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Avatar from "../ui/Avatar";
import { EmptyState, Skeleton } from "../ui/Page";

interface Props {
  project: Project;
  channel: Channel;
  title: string;
  onBack?: React.ReactNode;
}

const MAX_FILE = 10 * 1024 * 1024;
// messages from one person this close together share a heading
const GROUP_MINUTES = 5;

const merge = (list: Message[], incoming: Message[]) => {
  const byId = new Map(list.map((m) => [m._id, m]));
  incoming.forEach((m) => byId.set(m._id, m));
  return Array.from(byId.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id));
};

const fileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// "@name" stands out
const withMentions = (text: string) =>
  text.split(/(@[^\s@.,!?;:]+)/).map((part, i) =>
    i % 2 ? <span key={i} className="rounded bg-emerald-50 px-0.5 font-medium text-emerald-700">{part}</span> : part
  );

function Chat({ project, channel, title, onBack }: Props) {
  const listen = useEvents();
  const { openModalForAdd } = useTasks();
  const userId: string | undefined = useUserContext().user._id;
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const first = useRef(true);
  const direct = channel.type === "dm";

  const base = `${API}/projects/${project._id}`;
  const url = `${base}/channels/${channel._id}`;

  const fetchPage = useCallback(
    async (before?: string) => {
      try {
        const res = await axios.get(`${url}/messages`, { params: { before } });
        setMessages((list) => merge(list, res.data.messages));
        // refreshing the newest page says nothing about what is above older ones
        if (before || first.current) setHasMore(res.data.hasMore);
        first.current = false;
      } catch (error) {
        toast.error(errorMessage(error));
      }
      setLoading(false);
    },
    [url]
  );

  useEffect(() => {
    fetchPage();
    return listen((event) => {
      // refresh after a reconnect or a task change, so nothing goes stale
      if (event.type === "connected" || (event.type === "tasks" && event.projectId === project._id)) fetchPage();
      if (event.type === "message" && event.message.channel === channel._id) setMessages((list) => merge(list, [event.message]));
    });
  }, [fetchPage, listen, channel._id, project._id]);

  // follow new messages, but stay put when older ones are added above
  const newest = messages[messages.length - 1]?._id;
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [newest]);

  const submit = async (request: () => Promise<{ data: Message }>) => {
    setSending(true);
    try {
      const res = await request();
      setMessages((list) => merge(list, [res.data]));
      return true;
    } catch (error: any) {
      toast.error(error.response?.status === 413 ? "Files can be up to 10 MB" : errorMessage(error));
      return false;
    } finally {
      setSending(false);
    }
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || sending) return;
    if (await submit(() => axios.post(`${url}/messages`, { text }))) setText("");
  };

  const sendFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE) return toast.error("Files can be up to 10 MB");
    await submit(() =>
      axios.post(`${url}/files`, file, {
        params: { name: file.name, type: file.type },
        headers: { "Content-Type": "application/octet-stream" },
      })
    );
  };

  const attachment = (message: Message) => {
    const file = message.file!;
    const href = `${base}/files/${message._id}`;
    if (/^image\/(png|jpe?g|gif|webp)$/.test(file.type)) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 block w-fit max-w-full">
          {/* a plain img, so the session cookie goes with the request */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={href} alt={file.name} className="max-h-60 max-w-full rounded-sm border border-slate-200" />
        </a>
      );
    }
    return (
      <a href={href} className="card mt-1 flex w-fit max-w-full items-center gap-3 px-3 py-2 hover:border-emerald-300">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm bg-emerald-50 text-emerald-600"><FileText size={16} /></span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-slate-800">{file.name}</span>
          <span className="block text-xs text-slate-400">{fileSize(file.size)}</span>
        </span>
      </a>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <header className="flex h-14 flex-shrink-0 items-center gap-2.5 border-b border-slate-200 px-3 md:px-4">
        {onBack}
        {direct ? <Lock size={16} className="text-slate-400" /> : <Hash size={17} className="text-slate-400" />}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">{title}</h2>
          <p className="truncate text-xs text-slate-500">{direct ? "Private: only you two can see this" : `${project.members.length} member${project.members.length === 1 ? "" : "s"} · ${project.name}`}</p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto py-3">
        {hasMore && (
          <button type="button" className="btn-secondary mx-auto mb-2 flex !h-7 !text-xs" onClick={() => fetchPage(messages[0]?._id)}>
            Load older messages
          </button>
        )}
        {loading && <div className="flex flex-col gap-3 px-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-10 w-1/2" /></div>}
        {!loading && messages.length === 0 && <EmptyState icon={MessageSquare} title="No messages yet" text="Say hello to get the conversation going." />}
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const newDay = !moment(message.createdAt).isSame(previous?.createdAt ?? 0, "day");
          const grouped = !newDay && previous?.user?._id === message.user?._id && moment(message.createdAt).diff(previous.createdAt, "minutes") < GROUP_MINUTES;
          return (
            <React.Fragment key={message._id}>
              {newDay && (
                <p className="my-3 flex items-center gap-3 px-4 text-xs font-medium text-slate-400 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">
                  {moment(message.createdAt).calendar(null, { sameDay: "[Today]", lastDay: "[Yesterday]", lastWeek: "dddd", sameElse: "D MMM YYYY" })}
                </p>
              )}
              <div className={`group relative flex gap-3 px-3 py-0.5 hover:bg-slate-50 md:px-4 ${grouped ? "" : "mt-2"}`}>
                <span className="w-8 flex-shrink-0">
                  {!grouped ? (
                    <Avatar name={message.user?.name} />
                  ) : (
                    <time className="hidden pt-1 text-[0.6rem] text-slate-400 group-hover:block">{moment(message.createdAt).format("h:mm")}</time>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  {!grouped && (
                    <p className="flex items-baseline gap-2">
                      <span className="truncate text-sm font-semibold">{message.user?._id === userId ? "You" : message.user?.name ?? "Deleted user"}</span>
                      <time className="flex-shrink-0 text-xs text-slate-400">{moment(message.createdAt).format("h:mm A")}</time>
                    </p>
                  )}
                  {message.text && <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{withMentions(message.text)}</p>}
                  {message.file?.name && attachment(message)}
                  {message.task && (
                    <span className={`badge mt-1 !h-auto max-w-full !whitespace-normal py-0.5 ${message.task.completed ? "bg-emerald-50 text-emerald-700" : "bg-emerald-50 text-emerald-700"}`}>
                      <CheckCircle2 size={12} className="flex-shrink-0" />
                      {message.task.completed ? "Done" : "Task"}: {message.task.title}
                    </span>
                  )}
                </div>
                {!direct && !message.task && message.text && (
                  <button
                    type="button"
                    className="btn-secondary !h-7 self-start !px-2 !text-xs md:absolute md:right-4 md:top-0 md:opacity-0 md:focus:opacity-100 md:group-hover:opacity-100"
                    onClick={() => openModalForAdd({ projectId: project._id, messageId: message._id, title: message.text.slice(0, 150), description: message.text })}
                    aria-label="Make a task from this message"
                  >
                    <SquarePlus size={14} /> <span className="hidden sm:inline">Make task</span>
                  </button>
                )}
              </div>
            </React.Fragment>
          );
        })}
        <div ref={bottom} />
      </div>

      <form className="flex-shrink-0 border-t border-slate-200 p-3" onSubmit={send}>
        <div className="rounded border border-slate-200 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100">
          <textarea
            className="block max-h-32 w-full resize-none rounded border-0 bg-transparent px-3 pt-2.5 text-sm focus:shadow-none"
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
            }}
            maxLength={2000}
            placeholder={direct ? `Message ${title}` : "Message, @name or /task title"}
            aria-label="Message"
          />
          <div className="flex items-center gap-0.5 p-1.5">
            <input ref={picker} type="file" className="hidden" onChange={sendFile} />
            <button type="button" className="btn-icon !h-8 !w-8" onClick={() => picker.current?.click()} disabled={sending} aria-label="Attach a file" title="Attach a file (up to 10 MB)">
              <Paperclip size={16} />
            </button>
            {["👍", "🎉", "✅", "😄"].map((emoji) => (
              <button key={emoji} type="button" className="btn-icon !h-8 !w-8 max-[380px]:hidden" aria-label={`Add ${emoji}`} onClick={() => setText((now) => (now + emoji).slice(0, 2000))}>
                {emoji}
              </button>
            ))}
            <button type="submit" className="btn-primary ml-auto !h-8" disabled={!text.trim() || sending}>
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Chat;
