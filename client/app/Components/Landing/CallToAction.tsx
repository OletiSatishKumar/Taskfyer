"use client";
import { motion } from "framer-motion";
import { ArrowRight, Bell, CalendarClock, Check, Flag, MessagesSquare, Star } from "lucide-react";
import Link from "next/link";
import React from "react";

const floating = [
  { icon: Check, place: "left-[8%] top-[18%]" },
  { icon: Flag, place: "left-[18%] bottom-[16%]" },
  { icon: Bell, place: "left-[30%] top-[10%]" },
  { icon: Star, place: "right-[28%] bottom-[10%]" },
  { icon: CalendarClock, place: "right-[16%] top-[14%]" },
  { icon: MessagesSquare, place: "right-[7%] bottom-[24%]" },
];

function CallToAction() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 100, damping: 16 }}
      className="relative mx-auto max-w-[84rem] overflow-hidden rounded-3xl border border-orange-100 bg-orange-50 px-6 py-14 text-center text-zinc-900"
    >
      {floating.map(({ icon: Icon, place }, i) => (
        <motion.span
          key={place}
          aria-hidden
          className={`absolute hidden h-11 w-11 items-center justify-center rounded-2xl border border-orange-200 bg-white text-orange-600 md:flex ${place}`}
          animate={{ y: [0, -18, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon size={24} />
        </motion.span>
      ))}

      <div className="relative">
        <h2 className="text-3xl font-extrabold md:text-4xl">Ready to get organised?</h2>
        <p className="mt-3 text-base text-zinc-600">Create your account and add your first task today.</p>
        <motion.div className="mt-7 inline-block" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <Link href="/register" className="group relative flex items-center gap-3 overflow-hidden rounded-full bg-orange-600 px-7 py-3 text-base font-bold text-white shadow-xl shadow-orange-600/30">
            <motion.span
              aria-hidden
              className="absolute inset-y-0 w-16 -skew-x-12 bg-white/25"
              animate={{ left: ["-30%", "130%"] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.6 }}
            />
            Create free account
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default CallToAction;
