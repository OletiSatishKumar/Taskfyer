"use client";
import { useDialog } from "@/app/Components/ui/Dialogs";
import { Page, PageHeader } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import Link from "next/link";
import React, { useEffect, useState } from "react";

function Row({ title, text, children }: { title: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-4 last:border-0">
      <div className="min-w-[12rem] flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="break-words text-sm text-slate-500">{text}</p>
      </div>
      {children}
    </div>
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

  return (
    <Page narrow>
      <PageHeader title="Settings" />

      <h2 className="section-title mb-2">Account</h2>
      <section className="card mb-6">
        <Row title="Profile and password" text={user.email}>
          <Link href="/profile" className="btn-secondary">Open profile</Link>
        </Row>
        <Row title="Email verification" text={user.isVerified ? "Your email address is verified." : "Your email address is not verified yet."}>
          {user.isVerified ? (
            <span className="badge bg-emerald-50 text-emerald-700">Verified</span>
          ) : (
            <button type="button" className="btn-secondary" disabled={sending} onClick={async () => { setSending(true); await emailVerification(); setSending(false); }}>
              {sending ? "Sending…" : "Send verification email"}
            </button>
          )}
        </Row>
        <Row title="Log out" text="End your session on this device.">
          <button type="button" className="btn-secondary" onClick={logoutUser}>Log out</button>
        </Row>
      </section>

      <h2 className="section-title mb-2">Notifications</h2>
      <section className="card mb-6">
        <Row title="Desktop alerts" text={alerts[permission]}>
          {permission === "default" && (
            <button type="button" className="btn-primary" onClick={async () => setPermission(await window.Notification.requestPermission())}>
              Turn on
            </button>
          )}
          {permission === "granted" && <span className="badge bg-emerald-50 text-emerald-700">On</span>}
        </Row>
      </section>

      <h2 className="section-title mb-2">Data</h2>
      <section className="card !border-red-200">
        <Row title="Delete all personal tasks" text="Project tasks are not affected.">
          <button type="button" className="btn-danger" disabled={!tasks.length} onClick={deleteAll}>Delete all</button>
        </Row>
      </section>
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
