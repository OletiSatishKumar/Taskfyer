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
      className="relative mx-auto max-w-[84rem] overflow-hidden rounded-3xl bg-gradient-to-br from-[#09326c] via-[#0055cc] to-[#1d7aed] px-6 py-14 text-center text-white shadow-2xl"
    >
      {["left-[-6rem] top-[-8rem] bg-[#e86ca8]/40", "right-[-6rem] bottom-[-8rem] bg-[#5eead4]/35"].map((blob, i) => (
        <motion.span
          key={blob}
          aria-hidden
          className={`absolute h-80 w-80 rounded-full blur-3xl ${blob}`}
          animate={{ x: [0, i ? -120 : 120, 0], y: [0, i ? -40 : 40, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {floating.map(({ icon: Icon, place }, i) => (
        <motion.span
          key={place}
          aria-hidden
          className={`absolute hidden h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur md:flex ${place}`}
          animate={{ y: [0, -18, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon size={24} />
        </motion.span>
      ))}

      <div className="relative">
        <h2 className="text-3xl font-extrabold md:text-4xl">Ready to get organised?</h2>
        <p className="mt-3 text-base text-white/75">Create your account and add your first task today.</p>
        <motion.div className="mt-7 inline-block" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <Link href="/register" className="group relative flex items-center gap-3 overflow-hidden rounded-full bg-white px-7 py-3 text-base font-bold text-[#3b2f8f] shadow-xl">
            <motion.span
              aria-hidden
              className="absolute inset-y-0 w-16 -skew-x-12 bg-[#0c66e4]/20"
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
