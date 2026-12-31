"use client";
import { motion } from "framer-motion";
import { Briefcase, Check, GraduationCap, Users } from "lucide-react";
import React from "react";
import useTick from "./useTick";

// sample data: one small scene per audience

function Study() {
  const done = useTick(4, 1300);
  return (
    <ul className="flex w-full flex-col gap-2">
      {["Maths assignment", "Exam revision", "Group project"].map((name, i) => (
        <li key={name} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
          <motion.span animate={{ scale: i < done ? [1, 1.4, 1] : 1 }} className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${i < done ? "border-transparent bg-[#0c66e4] text-white" : "border-gray-300"}`}>
            {i < done && <Check size={12} />}
          </motion.span>
          <span className={i < done ? "text-gray-400 line-through" : "text-gray-700"}>{name}</span>
        </li>
      ))}
    </ul>
  );
}

const day = [
  { time: "09:00", name: "Plan the day" },
  { time: "11:30", name: "Client report" },
  { time: "16:00", name: "Review work" },
];

function Day() {
  const now = useTick(day.length, 1500);
  return (
    <div className="relative w-full">
      <motion.span className="brand-gradient absolute left-0 right-0 h-11 rounded-xl shadow-lg" animate={{ top: now * 52 }} transition={{ type: "spring", stiffness: 200, damping: 22 }} />
      <ul className="relative flex flex-col gap-2">
        {day.map((item, i) => (
          <li key={item.time} className={`flex h-11 items-center gap-4 px-4 text-sm font-semibold transition-colors ${i === now ? "text-white" : "text-gray-600"}`}>
            <span className="tabular-nums">{item.time}</span>
            {item.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

const team = [
  { initial: "A", color: "bg-rose-500", x: 50, y: 18 },
  { initial: "B", color: "bg-[#1d7aed]", x: 18, y: 80 },
  { initial: "C", color: "bg-amber-500", x: 82, y: 80 },
];

function Team() {
  const at = useTick(team.length, 1400);
  return (
    <div className="relative h-36 w-full">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M50 18L18 80H82Z" fill="none" stroke="#0c66e4" strokeOpacity="0.35" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
      </svg>
      {team.map((person, i) => (
        <motion.span
          key={person.initial}
          animate={{ scale: i === at ? 1.25 : 1 }}
          style={{ left: `${person.x}%`, top: `${person.y}%` }}
          className={`absolute -ml-6 -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white font-bold text-white shadow-md ${person.color}`}
        >
          {person.initial}
        </motion.span>
      ))}
      <motion.span
        className="absolute -ml-10 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1 text-xs font-semibold text-white shadow-lg"
        initial={false}
        animate={{ left: `${team[at].x}%`, top: `${team[at].y - 45 < 0 ? team[at].y + 20 : team[at].y - 45}%` }}
        transition={{ type: "spring", stiffness: 90, damping: 14 }}
      >
        Your turn
      </motion.span>
    </div>
  );
}

const groups = [
  { title: "Students", text: "Keep assignments, exam prep and group work in one place.", icon: GraduationCap, Scene: Study, color: "from-[#0c66e4] to-[#a78bfa]", tint: "bg-[#f3f1ff]" },
  { title: "Professionals", text: "Plan your day and see at a glance what is running late.", icon: Briefcase, Scene: Day, color: "from-[#1d7aed] to-[#5eead4]", tint: "bg-[#eefaf9]" },
  { title: "Small teams", text: "Know who is doing what without long status meetings.", icon: Users, Scene: Team, color: "from-[#e86ca8] to-[#fbbf24]", tint: "bg-[#fff3f6]" },
];

function Audience() {
  return (
    <div className="mx-auto grid max-w-[84rem] gap-8 md:grid-cols-3">
      {groups.map(({ title, text, icon: Icon, Scene, color, tint }, i) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 70, rotate: (i - 1) * 6 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: "spring", stiffness: 100, damping: 16, delay: i * 0.15 }}
          whileHover={{ y: -10 }}
          className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md transition-shadow hover:shadow-2xl"
        >
          <div aria-hidden className={`flex h-56 items-center p-6 ${tint}`}>
            <Scene />
          </div>
          <div className="relative p-7 pt-10">
            <span className={`absolute -top-7 left-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 ${color}`}>
              <Icon size={26} />
            </span>
            <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
            <p className="mt-2 text-gray-500">{text}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default Audience;
