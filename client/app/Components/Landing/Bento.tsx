"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check, Paperclip } from "lucide-react";
import React from "react";
import useTick from "./useTick";

// each tile is a small self-playing demo of one feature, with sample data

const sorted = [
  { name: "Fix the login bug", tag: "High", color: "bg-rose-100 text-rose-700" },
  { name: "Write the report", tag: "Medium", color: "bg-amber-100 text-amber-700" },
  { name: "Tidy the notes", tag: "Low", color: "bg-emerald-100 text-emerald-700" },
];
const orders = [[2, 0, 1], [0, 1, 2], [0, 1, 2], [1, 2, 0]];

function Priorities() {
  const tick = useTick(orders.length, 1500);
  return (
    <ul className="flex flex-col gap-2">
      {orders[tick].map((i) => (
        <motion.li layout key={sorted[i].name} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3 font-medium text-gray-700 shadow-sm">
          {sorted[i].name}
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${sorted[i].color}`}>{sorted[i].tag}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function Calendar() {
  const day = useTick(21, 450);
  return (
    <div className="grid grid-cols-7 gap-2">
      {Array.from({ length: 21 }, (_, i) => (
        <motion.span
          key={i}
          animate={{ scale: i === day ? 1.25 : 1 }}
          className={`flex aspect-square items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
            i === day ? "brand-gradient text-white shadow-lg" : i < day ? "bg-[#1d7aed]/15 text-[#0055cc]" : "bg-white text-gray-400"
          }`}
        >
          {i + 1}
        </motion.span>
      ))}
    </div>
  );
}

function Progress() {
  const step = useTick(5, 1100);
  return (
    <div className="flex items-center justify-center gap-6">
      <svg viewBox="0 0 36 36" className="h-32 w-32 -rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" stroke="#e9e7ff" strokeWidth="4" />
        <motion.circle cx="18" cy="18" r="15" fill="none" stroke="#0c66e4" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: step / 4, opacity: step ? 1 : 0 }} transition={{ duration: 0.6 }} />
      </svg>
      <div className="flex h-32 items-end gap-2">
        {[45, 70, 55, 90, 75].map((height, i) => (
          <motion.span key={i} className="brand-gradient w-4 rounded-t-md" animate={{ height: `${i <= step ? height : 12}%` }} transition={{ type: "spring", stiffness: 160, damping: 16 }} />
        ))}
      </div>
    </div>
  );
}

const columns = ["To do", "Doing", "Done"];

function MiniBoard() {
  const at = useTick(3, 1600);
  return (
    <div className="grid grid-cols-3 gap-3">
      {columns.map((name, i) => (
        <div key={name} className="min-h-[9rem] rounded-xl bg-white/70 p-2">
          <p className="mb-2 text-xs font-bold uppercase text-gray-400">{name}</p>
          <div className="mb-2 h-8 rounded-lg bg-gray-100" />
          {at === i && (
            <motion.div layoutId="moving-card" transition={{ type: "spring", stiffness: 180, damping: 20 }} className="brand-gradient rounded-lg p-2 text-sm font-semibold text-white shadow-lg">
              New design
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
}

const messages = [
  { text: "Is the mockup ready?", mine: false },
  { text: "Yes, sharing it now.", mine: true },
  { text: "home-page.png", mine: true, file: true },
  { text: "Looks great!", mine: false },
];

function Talk() {
  const count = useTick(messages.length + 2, 1100);
  const shown = messages.slice(0, count);
  return (
    <div className="flex h-44 flex-col justify-end gap-2 overflow-hidden">
      <AnimatePresence initial={false}>
        {shown.map((m) => (
          <motion.p
            key={m.text}
            layout
            initial={{ opacity: 0, scale: 0.6, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`flex w-fit items-center gap-2 rounded-2xl px-4 py-2 text-sm ${
              m.mine ? "brand-gradient self-end rounded-br-sm text-white" : "rounded-bl-sm bg-white text-gray-700"
            }`}
          >
            {m.file && <Paperclip size={14} />}
            {m.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}

const alerts = ["A task was assigned to you", "New message in # design", "Someone asked to join"];

function Alerts() {
  const tick = useTick(alerts.length, 1800);
  return (
    <div className="flex flex-col items-center gap-4">
      <motion.span key={tick} animate={{ rotate: [0, 22, -18, 12, -8, 0] }} transition={{ duration: 0.8 }} className="brand-gradient relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg">
        <Bell size={28} />
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-bold">
          {tick + 1}
        </motion.span>
      </motion.span>
      <AnimatePresence mode="wait">
        <motion.p key={tick} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-md">
          <Check size={16} className="text-[#1d7aed]" />
          {alerts[tick]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

const tiles = [
  { title: "Priorities", text: "Important work moves to the front.", Demo: Priorities, span: "lg:col-span-2", tint: "from-rose-50" },
  { title: "Due dates", text: "Know what is coming and when.", Demo: Calendar, span: "", tint: "from-orange-50" },
  { title: "Progress", text: "Watch your finished work add up.", Demo: Progress, span: "", tint: "from-violet-50" },
  { title: "Team boards", text: "Assign tasks and track who has what.", Demo: MiniBoard, span: "lg:col-span-2", tint: "from-teal-50" },
  { title: "Project chat", text: "Messages and files beside the tasks.", Demo: Talk, span: "lg:col-span-2", tint: "from-sky-50" },
  { title: "Notifications", text: "Hear about it when you are needed.", Demo: Alerts, span: "", tint: "from-pink-50" },
];

function Bento() {
  return (
    <div className="mx-auto grid max-w-[84rem] gap-6 lg:grid-cols-3">
      {tiles.map(({ title, text, Demo, span, tint }, i) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 60, scale: 0.92 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: "spring", stiffness: 120, damping: 18, delay: (i % 2) * 0.15 }}
          whileHover={{ y: -8 }}
          className={`flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-gray-100 bg-gradient-to-br to-gray-50 p-7 shadow-sm transition-shadow hover:shadow-2xl hover:shadow-[#0c66e4]/15 ${tint} ${span}`}
        >
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-gray-500">{text}</p>
          </div>
          <div aria-hidden>
            <Demo />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default Bento;
