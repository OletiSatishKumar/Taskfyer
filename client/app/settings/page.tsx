"use client";
import { useDialog } from "@/app/Components/ui/Dialogs";
import Avatar from "@/app/Components/ui/Avatar";
import { Page } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import { motion } from "framer-motion";
import { ArrowRight, BellRing, LogOut, LucideIcon, MailCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

// one square of the settings board
function Tile({ icon: Icon, title, text, status, className = "", children }: { icon: LucideIcon; title: string; text: React.ReactNode; status?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return (
    <section className={`card lift group flex min-w-0 flex-col gap-4 p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded bg-orange-50 text-orange-600 transition duration-300 group-hover:-rotate-12 group-hover:bg-orange-600 group-hover:text-white">
          <Icon size={24} />
        </span>
        {status}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 break-words text-sm text-slate-500">{text}</p>
      </div>
      {children}
    </section>
  );
}

function Settings() {
  const { user, logoutUser, emailVerification } = useUserContext();
  const { tasks, deleteAllTasks } = useTasks();
  const ask = useDialog();
  const [permission, setPermission] = useState("unsupported");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if ("Notification" in window) setPermission(window.Notification.permission);
  }, []);

  const deleteAll = async () => {
    const sure = await ask({ title: "Delete all personal tasks?", text: `${tasks.length} task(s) will be removed. This cannot be undone.`, confirm: "Delete all", danger: true });
    if (sure) deleteAllTasks();
  };

  const alerts: Record<string, string> = {
    granted: "On. You get an alert when something arrives while Taskfyer is in the background.",
    denied: "Blocked in your browser. Allow notifications for this site in the browser's settings.",
    default: "Get an alert when something arrives while Taskfyer is in the background.",
    unsupported: "This browser does not support desktop alerts.",
  };

  const on = permission === "granted";

  return (
    <Page className="max-w-6xl">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">Preferences</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Settings</h1>
        <span aria-hidden className="grow mt-3 block h-1.5 w-20 rounded-full bg-orange-500" />
      </header>

      <div className="stagger grid gap-4 md:grid-cols-6">
        <section className="card flex min-w-0 flex-wrap items-center gap-4 !border-transparent !bg-[#521735] p-6 text-white md:col-span-6">
          <Avatar name={user.name} photo={user.photo} size="lg" className="ring-4 ring-white/20" />
          <div className="min-w-0 flex-1 basis-40">
            <p className="truncate text-lg font-semibold">{user.name}</p>
            <p className="truncate text-sm text-white/70">{user.email}</p>
          </div>
          <Link href="/profile" className="btn-primary">Edit profile <ArrowRight size={16} /></Link>
        </section>

        <Tile
          className="md:col-span-3"
          icon={MailCheck}
          title="Email verification"
          text={user.isVerified ? "Your email address is verified." : "Your email address is not verified yet."}
          status={<span className={`badge ${user.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{user.isVerified ? "Verified" : "Not verified"}</span>}
        >
          {!user.isVerified && (
            <button type="button" className="btn-primary self-start" disabled={sending} onClick={async () => { setSending(true); await emailVerification(); setSending(false); }}>
              {sending ? "Sending…" : "Send verification email"}
            </button>
          )}
        </Tile>

        <Tile
          className="md:col-span-3"
          icon={BellRing}
          title="Desktop alerts"
          text={alerts[permission]}
          status={
            // a site can ask for alerts, but only the browser can turn them off again
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label="Desktop alerts"
              disabled={permission !== "default"}
              onClick={async () => setPermission(await window.Notification.requestPermission())}
              className={`flex h-7 w-12 flex-shrink-0 items-center rounded-full p-1 transition-colors disabled:cursor-not-allowed ${on ? "justify-end bg-orange-600" : "justify-start bg-slate-200"}`}
            >
              <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className="block h-5 w-5 rounded-full bg-white shadow" />
            </button>
          }
        />

        <Tile className="md:col-span-6" icon={LogOut} title="Log out" text="End your session on this device.">
          <button type="button" className="btn-secondary self-start" onClick={logoutUser}>Log out</button>
        </Tile>

        <section className="flex min-w-0 flex-wrap items-center gap-4 rounded border-2 border-dashed border-red-300 bg-red-50 p-6 md:col-span-6">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded bg-red-600 text-white">
            <Trash2 size={24} />
          </span>
          <div className="min-w-0 flex-1 basis-48">
            <h2 className="text-base font-semibold">Delete all personal tasks</h2>
            <p className="text-sm text-slate-600">{tasks.length} task{tasks.length === 1 ? "" : "s"} stored. Project tasks are not affected.</p>
          </div>
          <button type="button" className="btn-danger" disabled={!tasks.length} onClick={deleteAll}>Delete all</button>
        </section>
      </div>
    </Page>
  );
}

export default function SettingsPage() {
  return (
    <Protected>
      <Settings />
    </Protected>
  );
}
