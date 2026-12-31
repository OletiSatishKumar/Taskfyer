"use client";
import { motion } from "framer-motion";
import { ArrowLeft, BellRing, CircleCheck, FolderKanban } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface Props {
  title: string;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const features = [
  { icon: CircleCheck, title: "Stay on top", text: "Track pending, completed and overdue tasks." },
  { icon: FolderKanban, title: "Work together", text: "Plan projects on shared boards with your team." },
  { icon: BellRing, title: "Never miss out", text: "Get notified when something needs you." },
];

const slide = (delay: number) => ({
  initial: { opacity: 0, x: -32 },
  animate: { opacity: 1, x: 0 },
  transition: { delay, duration: 0.6, ease: "easeOut" },
});

function Showcase() {
  return (
    <aside className="relative isolate hidden w-[53%] flex-col justify-between gap-10 overflow-hidden bg-emerald-900 px-12 py-12 text-white lg:flex xl:px-16">
      <motion.div {...slide(0)}>
        <Link href="/" className="inline-flex items-center gap-4 text-3xl font-bold">
          <span className="rounded-2xl bg-white p-2 shadow-lg">
            <Image src="/logo.png" width={44} height={44} alt="" className="h-11 w-11" priority />
          </span>
          Taskfyer
        </Link>
      </motion.div>

      <div>
        <motion.h2 {...slide(0.15)} className="max-w-lg text-4xl font-bold leading-tight">
          Organise your work. Finish what matters.
        </motion.h2>
        <ul className="mt-8 flex flex-col gap-5">
          {features.map(({ icon: Icon, title, text }, i) => (
            <motion.li key={title} {...slide(0.3 + i * 0.15)}>
              <motion.div whileHover={{ x: 8 }} className="group flex items-center gap-4">
                <motion.span
                  className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 transition-colors group-hover:bg-white/25"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ delay: i * 0.5, duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Icon size={24} />
                </motion.span>
                <span>
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block text-white/70">{text}</span>
                </span>
              </motion.div>
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.p {...slide(0.8)} className="text-sm text-white/50">
        Organise your tasks with Taskfyer
      </motion.p>
    </aside>
  );
}

function AuthShell({ title, subtitle, footer, children }: Props) {
  return (
    <main className="auth-page flex min-h-full w-full bg-slate-50 text-slate-900">
      <Showcase />

      <section className="flex flex-1 flex-col px-5 py-4">
        <Link href="/" className="group flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to home
        </Link>

        <div className="flex flex-1 items-center justify-center py-4">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="w-full max-w-[30rem] rounded-2xl bg-white p-5 shadow-xl shadow-slate-900/5 sm:px-8"
          >
            <div className="stagger text-center">
              <Image src="/logo.png" width={36} height={36} alt="" className="bob mx-auto h-9 w-9" priority />
              <h1 className="mt-2 text-xl font-bold tracking-tight">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            <div className="mt-4">{children}</div>
            {footer && <p className="mt-4 border-t border-slate-100 pt-3 text-center text-sm text-slate-500">{footer}</p>}
          </motion.div>
        </div>
      </section>
    </main>
  );
}

export default AuthShell;
