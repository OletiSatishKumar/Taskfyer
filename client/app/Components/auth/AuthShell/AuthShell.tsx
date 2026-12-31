"use client";
import { motion } from "framer-motion";
import { ArrowLeft, BellRing, CalendarDays, Check, CircleCheck, FolderKanban, MessageSquare } from "lucide-react";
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

const headline = "Organise your work. Finish what matters.".split(" ");

// small tiles drifting down the empty side of the panel
const tiles = [
  { icon: Check, place: "right-[12%] top-[12%]", tone: "bg-orange-500 text-white" },
  { icon: CalendarDays, place: "right-[7%] top-[46%]", tone: "bg-orange-100 text-orange-600" },
  { icon: MessageSquare, place: "right-[16%] bottom-[12%]", tone: "bg-white text-orange-600" },
];

function Decor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {["-right-40 -top-40 h-[30rem] w-[30rem]", "-bottom-52 -left-40 h-[34rem] w-[34rem]"].map((ring, i) => (
        <motion.span key={ring} className={`absolute rounded-full border-2 border-dashed border-orange-300/50 ${ring}`} animate={{ rotate: i ? -360 : 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} />
      ))}
      {tiles.map(({ icon: Icon, place, tone }, i) => (
        <motion.span
          key={place}
          className={`absolute hidden h-14 w-14 items-center justify-center rounded-2xl shadow-lg xl:flex ${place} ${tone}`}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1, y: [0, -18, 0], rotate: [-8, 8, -8] }}
          transition={{
            opacity: { delay: 0.6 + i * 0.2 },
            scale: { delay: 0.6 + i * 0.2, type: "spring", stiffness: 200 },
            y: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 6 + i, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <Icon size={24} />
        </motion.span>
      ))}
    </div>
  );
}

function Showcase() {
  return (
    <aside className="relative isolate hidden w-[53%] flex-col justify-between gap-10 overflow-hidden border-r border-orange-100 bg-orange-50 px-12 py-12 text-zinc-900 lg:flex xl:px-16">
      <Decor />
      <motion.div {...slide(0)}>
        <Link href="/" className="inline-flex items-center gap-4 text-3xl font-bold">
          <span className="rounded-2xl bg-white p-2 shadow-lg">
            <Image src="/logo.png" width={44} height={44} alt="" className="h-11 w-11" priority />
          </span>
          Taskfyer
        </Link>
      </motion.div>

      <div>
        <h2 className="max-w-lg text-4xl font-bold leading-tight">
          {headline.map((word, i) => (
            <React.Fragment key={i}>
              <motion.span className={`inline-block ${i > 2 ? "text-orange-600" : ""}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.09, type: "spring", stiffness: 160, damping: 14 }}>
                {word}
              </motion.span>{" "}
            </React.Fragment>
          ))}
        </h2>
        <motion.span aria-hidden className="mt-4 block h-1.5 w-28 origin-left rounded-full bg-orange-500" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.9, duration: 0.6, ease: "easeOut" }} />
        <ul className="mt-8 flex flex-col gap-5">
          {features.map(({ icon: Icon, title, text }, i) => (
            <motion.li key={title} {...slide(0.3 + i * 0.15)}>
              <motion.div whileHover={{ x: 8 }} className="group flex items-center gap-4">
                <motion.span
                  className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-orange-200 bg-white text-orange-600 transition-colors group-hover:bg-orange-500 group-hover:text-white"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ delay: i * 0.5, duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Icon size={24} />
                </motion.span>
                <span>
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block text-zinc-600">{text}</span>
                </span>
              </motion.div>
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.p {...slide(0.8)} className="text-sm text-zinc-500">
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
