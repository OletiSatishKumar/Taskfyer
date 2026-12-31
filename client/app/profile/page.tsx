"use client";
import AuthField, { passwordError } from "@/app/Components/auth/AuthField/AuthField";
import Avatar from "@/app/Components/ui/Avatar";
import { Page } from "@/app/Components/ui/Page";
import Protected from "@/app/Components/ui/Protected";
import { useTasks } from "@/context/taskContext";
import { useUserContext } from "@/context/userContext";
import useWorkspace from "@/hooks/useWorkspace";
import { Task } from "@/utils/types";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, KeyRound, Loader2, ShieldCheck, UserRound } from "lucide-react";
import React, { useState } from "react";

const tabs = [
  { id: "about", label: "About you", icon: UserRound },
  { id: "security", label: "Security", icon: ShieldCheck },
];

// a label and what it is for on the left, the field on the right
function Row({ label, hint, htmlFor, children }: { label: string; hint: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-slate-100 px-6 py-5 md:grid-cols-[14rem_1fr] md:gap-6">
      <div>
        <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-900">{label}</label>
        <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

// three bars that fill as the new password gets longer and more mixed
function Strength({ password }: { password: string }) {
  const score = !password ? 0 : password.length < 6 ? 1 : password.length >= 10 && /\d/.test(password) && /[^a-z0-9]/i.test(password) ? 3 : 2;
  const [text, color] = [["", ""], ["Too short", "bg-red-500"], ["Good", "bg-yellow-500"], ["Strong", "bg-emerald-500"]][score];
  return (
    <div className="mt-2 flex items-center gap-2" aria-live="polite">
      {[1, 2, 3].map((step) => (
        <span key={step} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <span className={`block h-full origin-left rounded-full transition-transform duration-500 ${color} ${score >= step ? "scale-x-100" : "scale-x-0"}`} />
        </span>
      ))}
      <span className="w-16 text-right text-xs text-slate-500">{text}</span>
    </div>
  );
}

function Profile() {
  const { user, updateUser, changePassword } = useUserContext();
  const { tasks } = useTasks();
  const { projects } = useWorkspace();
  const [tab, setTab] = useState("about");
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
  const stats = [
    { label: "Tasks", value: tasks.length },
    { label: "Done", value: tasks.filter((t: Task) => t.completed).length },
    { label: "Projects", value: projects.length },
  ];

  return (
    <Page className="!grid max-w-6xl items-start gap-5 lg:grid-cols-[20rem_1fr]">
      <aside className="card overflow-hidden text-center lg:sticky lg:top-6">
        <div className="h-24 bg-[#521735]" />
        <div className="px-5 pb-5">
          <div className="relative mx-auto -mt-14 h-28 w-28">
            <motion.span aria-hidden className="absolute inset-0 rounded-full border-2 border-dashed border-orange-500" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
            <Avatar name={user.name} photo={user.photo} size="lg" className="absolute inset-2 !h-24 !w-24 !text-3xl ring-4 ring-white" />
          </div>
          <h1 className="mt-3 flex items-center justify-center gap-1.5 text-xl font-bold">
            <span className="truncate">{user.name}</span>
            {user.isVerified && <BadgeCheck size={18} className="flex-shrink-0 text-emerald-600" aria-label="Verified email" />}
          </h1>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          {/* follows what is typed, before it is saved */}
          {bio.trim() && <p className="mt-3 break-words rounded-sm bg-orange-50 px-3 py-2 text-sm text-slate-600">{bio}</p>}
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {stats.map((stat) => (
              <div key={stat.label} className="lift flex flex-col-reverse rounded-sm border border-slate-100 py-2.5">
                <dt className="text-xs text-slate-500">{stat.label}</dt>
                <dd className="text-2xl font-bold text-orange-600">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>

      <div className="min-w-0">
        <nav aria-label="Profile sections" className="mb-4 inline-flex gap-1 rounded-full border border-slate-200 bg-white p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)} className={`relative isolate flex h-9 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${tab === id ? "text-white" : "text-slate-600 hover:text-orange-700"}`}>
              {tab === id && <motion.span layoutId="profile-tab" aria-hidden className="absolute inset-0 -z-10 rounded-full bg-orange-600" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
            {tab === "about" ? (
              <form className="card" onSubmit={save}>
                <Row label="Full name" hint="Shown to your teammates." htmlFor="name">
                  <input id="name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
                </Row>
                <Row label="Email" hint="Your email cannot be changed." htmlFor="email">
                  <input id="email" className="input !bg-slate-50 !text-slate-500" readOnly value={user.email ?? ""} />
                </Row>
                <Row label="Bio" hint="A short line about you." htmlFor="bio">
                  <textarea id="bio" className="input resize-y" rows={4} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} />
                  <p className="mt-1 text-right text-xs text-slate-400">{bio.length}/300</p>
                </Row>
                <div className="flex items-center justify-end gap-3 px-6 py-4">
                  {dirty && <span className="mr-auto text-sm text-orange-700">You have unsaved changes.</span>}
                  <button type="submit" className="btn-primary" disabled={saving || !dirty || !name.trim()}>
                    {saving && <Loader2 size={15} className="animate-spin" />}
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            ) : (
              <form noValidate className="card" onSubmit={change}>
                <div className="flex items-center gap-4 border-b border-slate-100 px-6 py-5">
                  <span className="bob flex h-12 w-12 flex-shrink-0 items-center justify-center rounded bg-orange-50 text-orange-600">
                    <KeyRound size={24} />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold">Change password</h2>
                    <p className="text-sm text-slate-500">Use at least 6 characters.</p>
                  </div>
                </div>
                <div className="flex max-w-md flex-col gap-4 px-6 py-5">
                  <AuthField id="current" label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={tried && !current ? "Enter your current password." : ""} />
                  <div>
                    <AuthField id="new" label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={tried ? passwordError(next) : ""} />
                    <Strength password={next} />
                  </div>
                </div>
                <div className="flex justify-end border-t border-slate-100 px-6 py-4">
                  <button type="submit" className="btn-primary" disabled={changing || !current || !next}>
                    {changing && <Loader2 size={15} className="animate-spin" />}
                    {changing ? "Changing…" : "Change password"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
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
