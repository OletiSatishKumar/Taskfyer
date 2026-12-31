"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Lock, Mail, User } from "lucide-react";
import React from "react";
import useTick from "./useTick";

// each step plays a short demo with sample data

// reveals a string letter by letter once the counter reaches `from`
const typed = (text: string, tick: number, from: number) => text.slice(0, Math.max(0, tick - from));

function SignUp() {
  const tick = useTick(48, 110);
  const fields = [
    { icon: User, value: typed("Alex Kumar", tick, 0) },
    { icon: Mail, value: typed("alex@example.com", tick, 10) },
    { icon: Lock, value: typed("••••••••", tick, 26) },
  ];
  return (
    <div className="flex flex-col gap-2">
      {fields.map(({ icon: Icon, value }, i) => (
        <p key={i} className="flex h-10 items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700">
          <Icon size={16} className="text-gray-400" />
          {value}
        </p>
      ))}
      <motion.p animate={{ scale: tick > 36 && tick < 41 ? 0.94 : 1 }} className="brand-gradient mt-1 rounded-xl py-2 text-center text-sm font-bold text-white">
        {tick > 40 ? "Account created ✓" : "Create account"}
      </motion.p>
    </div>
  );
}

function AddTask() {
  const tick = useTick(40, 130);
  const title = "Prepare the demo";
  return (
    <div className="flex flex-col gap-3">
      <p className="flex h-11 items-center rounded-xl border-2 border-[#0c66e4]/40 bg-white px-3 text-sm text-gray-700">
        {tick < 24 ? typed(title, tick, 2) : ""}
        <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} className="ml-0.5 h-4 w-0.5 bg-[#0c66e4]" />
      </p>
      <div className="flex gap-2">
        {["Low", "Medium", "High"].map((level) => (
          <motion.span
            key={level}
            animate={{ scale: level === "High" && tick > 19 ? 1.1 : 1 }}
            className={`flex-1 rounded-lg py-1.5 text-center text-xs font-bold ${level === "High" && tick > 19 ? "bg-rose-500 text-white" : "bg-white text-gray-400"}`}
          >
            {level}
          </motion.span>
        ))}
      </div>
      <div className="h-14">
        <AnimatePresence>
          {tick >= 24 && (
            <motion.p initial={{ opacity: 0, y: -40, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-between rounded-xl border-l-4 border-rose-500 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-md">
              {title}
              <span className="text-xs text-gray-400">Today</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Invite() {
  const tick = useTick(5, 1100);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 rounded-xl bg-white p-2 pl-3 text-sm text-gray-400">
        <span className="min-w-0 flex-1 truncate">taskfyer/join/a8f3…</span>
        <motion.span animate={{ scale: tick === 1 ? 0.9 : 1 }} className="brand-gradient flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white">
          {tick >= 1 ? <Check size={14} /> : <Copy size={14} />}
          {tick >= 1 ? "Copied" : "Copy"}
        </motion.span>
      </div>
      <div className="h-16">
        <AnimatePresence>
          {tick >= 2 && (
            <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1d7aed] text-sm font-bold text-white">S</span>
              <span className="flex-1 text-sm font-semibold text-gray-700">{tick >= 3 ? "Sam joined" : "Sam wants to join"}</span>
              <motion.span animate={{ scale: tick === 3 ? [1, 1.3, 1] : 1 }} className={`rounded-lg px-3 py-1 text-xs font-bold ${tick >= 3 ? "bg-emerald-100 text-emerald-700" : "brand-gradient text-white"}`}>
                {tick >= 3 ? "Member" : "Approve"}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Finish() {
  const done = useTick(5, 900);
  const percent = Math.min(done, 3);
  return (
    <div className="flex flex-col gap-2">
      {["Write the plan", "Build the page", "Share with team"].map((name, i) => (
        <p key={name} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 text-sm font-medium">
          <motion.span animate={{ scale: i < done ? [1, 1.4, 1] : 1 }} className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${i < done ? "border-transparent bg-[#1d7aed] text-white" : "border-gray-300"}`}>
            {i < done && <Check size={12} />}
          </motion.span>
          <span className={i < done ? "text-gray-400 line-through" : "text-gray-700"}>{name}</span>
        </p>
      ))}
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-white">
        <motion.div className="brand-gradient h-full rounded-full" animate={{ width: `${(percent / 3) * 100}%` }} />
      </div>
    </div>
  );
}

const steps = [
  { title: "Create your account", text: "Sign up with your name, email and a password.", Demo: SignUp },
  { title: "Add your tasks", text: "Give each one a title, description, due date and priority.", Demo: AddTask },
  { title: "Invite your team", text: "Start a project, copy the invite link and approve who joins.", Demo: Invite },
  { title: "Get things done", text: "Mark tasks as completed and watch your progress grow.", Demo: Finish },
];

function Steps() {
  return (
    <ol className="mx-auto max-w-[84rem]">
      {steps.map(({ title, text, Demo }, i) => {
        const flip = i % 2 === 1;
        return (
          <li key={title} className="relative grid items-center gap-6 pb-16 pl-16 last:pb-0 md:grid-cols-2 md:gap-24 md:pl-0">
            {/* line to the next step, drawn when this one scrolls into view */}
            {i < steps.length - 1 && (
              <motion.span
                aria-hidden
                className="brand-gradient absolute bottom-0 left-[1.35rem] top-1/2 w-1 origin-top rounded-full md:left-1/2 md:-ml-0.5"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.3 }}
              />
            )}
            {i > 0 && <span aria-hidden className="brand-gradient absolute left-[1.35rem] top-0 h-1/2 w-1 md:left-1/2 md:-ml-0.5" />}

            <motion.span
              initial={{ scale: 0, rotate: -180 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 160, damping: 14 }}
              className="brand-gradient absolute left-0 top-1/2 z-10 -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-gray-50 text-lg font-extrabold text-white shadow-lg md:left-1/2 md:-ml-6"
            >
              {i + 1}
            </motion.span>

            <motion.div
              initial={{ opacity: 0, x: flip ? 80 : -80 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              className={flip ? "md:order-2" : "md:text-right"}
            >
              <h3 className="text-2xl font-bold text-gray-900 md:text-3xl">{title}</h3>
              <p className="mt-2 text-lg text-gray-500">{text}</p>
            </motion.div>

            <motion.div
              aria-hidden
              initial={{ opacity: 0, x: flip ? -80 : 80, rotate: flip ? -5 : 5 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.1 }}
              whileHover={{ y: -8 }}
              className="w-full max-w-xl justify-self-center rounded-3xl border border-white bg-gradient-to-br from-[#f3f1ff] to-[#eefaf9] p-5 shadow-xl shadow-[#0c66e4]/10"
            >
              <Demo />
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}

export default Steps;
