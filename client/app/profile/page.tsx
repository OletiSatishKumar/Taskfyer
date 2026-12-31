"use client";
import AuthField, { passwordError } from "@/app/Components/auth/AuthField/AuthField";
import Avatar from "@/app/Components/ui/Avatar";
import { Page, PageHeader } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useUserContext } from "@/context/userContext";
import React, { useState } from "react";

function Profile() {
  const { user, updateUser, changePassword } = useUserContext();
  const [name, setName] = useState<string>(user.name ?? "");
  const [bio, setBio] = useState<string>(user.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [tried, setTried] = useState(false);
  const [changing, setChanging] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await updateUser(e, { name: name.trim(), bio: bio.trim() });
    setSaving(false);
  };

  const change = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!current || passwordError(next)) return;
    setChanging(true);
    if (await changePassword(current, next)) {
      setCurrent("");
      setNext("");
      setTried(false);
    }
    setChanging(false);
  };

  const dirty = name !== (user.name ?? "") || bio !== (user.bio ?? "");

  return (
    <Page narrow>
      <PageHeader title="Profile" note="Keep your details up to date." />

      <form className="card mb-4" onSubmit={save}>
        <div className="flex items-center gap-4 border-b border-slate-100 p-5">
          <Avatar name={user.name} photo={user.photo} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user.name}</p>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <label className="label">
            Full name
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="label">
            Email
            <input className="input !bg-slate-50 !text-slate-500" readOnly value={user.email ?? ""} />
            <span className="text-xs font-normal text-slate-400">Your email cannot be changed.</span>
          </label>
          <label className="label sm:col-span-2">
            Bio
            <textarea className="input resize-y" rows={3} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} />
          </label>
        </div>
        <div className="flex justify-end border-t border-slate-100 px-5 py-3">
          <button type="submit" className="btn-primary" disabled={saving || !dirty || !name.trim()}>
            {saving ? "Saving…" : "Update profile"}
          </button>
        </div>
      </form>

      <form noValidate className="card" onSubmit={change}>
        <h2 className="section-title border-b border-slate-100 px-5 py-3">Change password</h2>
        <div className="grid items-start gap-4 p-5 sm:grid-cols-2">
          <AuthField id="current" label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={tried && !current ? "Enter your current password." : ""} />
          <AuthField id="new" label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={tried ? passwordError(next) : ""} />
        </div>
        <div className="flex justify-end border-t border-slate-100 px-5 py-3">
          <button type="submit" className="btn-secondary" disabled={changing || !current || !next}>
            {changing ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </Page>
  );
}

export default function ProfilePage() {
  return (
    <Protected>
      <Profile />
    </Protected>
  );
}
