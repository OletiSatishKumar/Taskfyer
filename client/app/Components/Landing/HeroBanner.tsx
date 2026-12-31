"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Caveat } from "next/font/google";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const handwriting = Caveat({ subsets: ["latin"], weight: ["600", "700"] });

// sample data: the notepad shows the team's project first, then one person's tasks
const pages = [
  {
    tab: "Team project",
    heading: "Website launch",
    stamp: "Shipped!",
    lines: [
      { text: "Plan the pages", who: "A" },
      { text: "Design the home page", who: "S" },
      { text: "Build the login", who: "R" },
      { text: "Write the content", who: "M" },
      { text: "Test and release", who: "A" },
    ],
    notes: [
      { title: "Sprint 1", text: "Ends Friday" },
      { title: "4 members", text: "All invited" },
      { title: "# design", text: "New mockup" },
    ],
  },
  {
    tab: "My tasks",
    heading: "My day",
    stamp: "Done!",
    lines: [
      { text: "Water the plants" },
      { text: "Call the client" },
      { text: "Finish the report" },
      { text: "Reply to emails" },
      { text: "Go home on time" },
    ],
    notes: [
      { title: "New idea!", text: "More coffee" },
      { title: "3:00 PM", text: "Team meeting" },
      { title: "Don't forget", text: "Send invoice" },
    ],
  },
];

const avatar: Record<string, string> = { A: "bg-rose-500", S: "bg-[#1d7aed]", R: "bg-amber-500", M: "bg-[#0c66e4]" };

// look and position of the three sticky notes
const noteStyles = [
  { color: "bg-[#fef08a]", fold: "bg-[#fde047]", place: "-top-14 -mr-1", tilt: -7 },
  { color: "bg-[#fbcfe8]", fold: "bg-[#f9a8d4]", place: "top-[36%] mr-8", tilt: 5 },
  { color: "bg-[#a7f3d0]", fold: "bg-[#6ee7b7]", place: "-bottom-14 -mr-4", tilt: -4 },
];

// one page: every line is written, then crossed off, then the stamp
const WRITE = 2;
const CROSS = WRITE * 5 + 2;
const STAMP = CROSS + 5 * 2 + 1;
const END = STAMP + 7;

type Note = { title: string; text: string } & (typeof noteStyles)[number];

// a taped note that swings out from the notepad, then unfolds its lower half
function Sticky({ note, open }: { note: Note; open: boolean }) {
  return (
    <motion.div
      className={`absolute right-full z-10 hidden w-40 lg:block ${note.place} [perspective:700px]`}
      initial={false}
      animate={{ opacity: open ? 1 : 0, x: open ? 0 : 90, scale: open ? 1 : 0.3, rotate: open ? note.tilt : 25 }}
      transition={{ type: "spring", stiffness: 150, damping: 13 }}
    >
      <motion.div
        animate={{ rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.1 }}
        className="drop-shadow-xl"
      >
        <span className="absolute -top-3 left-1/2 z-10 h-6 w-16 -translate-x-1/2 -rotate-3 bg-white/70 shadow-sm" />
        <div className={`flex h-[3.75rem] items-end rounded-t-md px-4 pb-1 ${note.color}`}>
          <p className={`${handwriting.className} text-3xl font-bold leading-none text-gray-800`}>{note.title}</p>
        </div>
        <motion.div
          className="relative origin-top [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateX: open ? 0 : 178 }}
          transition={{ delay: open ? 0.35 : 0, duration: 0.6, ease: [0.3, 1.4, 0.6, 1] }}
        >
          <div className={`min-h-[3rem] rounded-b-md px-4 pb-3 pt-1 ${note.color}`}>
            <motion.p
              initial={false}
              animate={{ opacity: open ? 1 : 0 }}
              transition={{ delay: open ? 0.75 : 0 }}
              className={`${handwriting.className} text-2xl leading-tight text-gray-700`}
            >
              {note.text}
            </motion.p>
          </div>
          {/* curled corner */}
          <span className={`absolute bottom-0 right-0 h-5 w-5 rounded-tl-lg ${note.fold}`} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Notepad() {
  const [{ page, tick }, setState] = useState({ page: 0, tick: 0 });
  const { heading, lines, notes, stamp } = pages[page];

  // turn the page once this one is finished
  useEffect(() => {
    const timer = setInterval(() => {
      setState((now) =>
        now.tick + 1 < END ? { ...now, tick: now.tick + 1 } : { page: (now.page + 1) % pages.length, tick: 0 }
      );
    }, 420);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotate: 8 }}
      animate={{ opacity: 1, y: 0, rotate: 2 }}
      transition={{ type: "spring", stiffness: 80, damping: 14, delay: 0.2 }}
      className="relative mx-auto w-full max-w-md lg:mr-2"
    >
      <div className="absolute -top-16 right-0 z-20 flex rounded-full border border-gray-200 bg-white p-1 text-sm font-semibold shadow-sm">
        {pages.map((item, i) => (
          <button
            key={item.tab}
            type="button"
            onClick={() => setState({ page: i, tick: 0 })}
            aria-pressed={i === page}
            className={`relative px-4 py-1.5 ${i === page ? "text-white" : "text-gray-500"}`}
          >
            {i === page && <motion.span layoutId="notepad-tab" className="brand-gradient absolute inset-0 rounded-full" />}
            <span className="relative">{item.tab}</span>
          </button>
        ))}
      </div>

      {/* notes open one after another while the list is being written */}
      {noteStyles.map((style, i) => (
        <Sticky key={i} note={{ ...style, ...notes[i] }} open={tick >= 2 + i * 4} />
      ))}

      {/* sheets underneath */}
      <span className="absolute inset-0 -rotate-6 rounded-2xl bg-[#ddd6fe]" />
      <span className="absolute inset-0 -rotate-3 rounded-2xl bg-[#c9f2ea]" />

      <div aria-hidden className="relative [perspective:1400px]">
        <div className="absolute -top-3 left-8 right-8 z-10 flex justify-between">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="h-7 w-2.5 rounded-full bg-gradient-to-b from-gray-400 to-gray-200 shadow" />
          ))}
        </div>

        {/* the old page lifts over the rings to show the next one */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={page}
            className="relative w-full origin-top rounded-2xl bg-white px-6 pb-6 pt-9 shadow-2xl shadow-[#0c66e4]/20 [backface-visibility:hidden]"
            initial={{ opacity: 0.6, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, zIndex: 1 }}
            exit={{ rotateX: 115, opacity: 0, zIndex: 2 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <div className={`${handwriting.className} text-gray-700`}>
              <p className="mb-2 text-4xl font-bold text-[#0055cc]">{heading}</p>
              <ul>
                {lines.map((line: { text: string; who?: string }, i) => {
                  const written = tick >= i * WRITE;
                  const crossed = tick >= CROSS + i * 2;
                  return (
                    <li key={line.text} className="flex h-[3.25rem] items-center gap-4 border-b border-[#dbe4ff]">
                      <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md border-2 transition-colors ${crossed ? "border-[#1d7aed] bg-[#1d7aed] text-white" : "border-gray-300"}`}>
                        {crossed && (
                          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}>
                            <Check size={16} strokeWidth={3} />
                          </motion.span>
                        )}
                      </span>
                      <span className="relative text-3xl">
                        <motion.span
                          className="inline-block whitespace-nowrap"
                          initial={false}
                          animate={{ clipPath: written ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                          transition={{ duration: written ? 0.75 : 0 }}
                        >
                          {line.text}
                        </motion.span>
                        <motion.span
                          className="absolute left-0 top-1/2 h-[3px] w-full origin-left rounded-full bg-[#e86ca8]"
                          initial={false}
                          animate={{ scaleX: crossed ? 1 : 0 }}
                        />
                      </span>
                      {line.who && written && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }} className={`ml-auto flex h-8 w-8 items-center justify-center rounded-full font-sans text-sm font-bold text-white ${avatar[line.who]}`}>
                          {line.who}
                        </motion.span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {tick >= STAMP && (
              <motion.span
                initial={{ scale: 3, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -14 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className={`${handwriting.className} absolute ${lines.some((line) => "who" in line) ? "-bottom-6 right-16" : "bottom-10 right-5"} rounded-xl border-4 border-[#1d7aed] bg-white/85 px-5 py-1 text-4xl font-bold text-[#0055cc]`}
              >
                {stamp}
              </motion.span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6 },
});

function HeroBanner() {
  return (
    <div className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center overflow-hidden bg-[#fbfaff] px-5 py-10 lg:px-12">
      <div aria-hidden className="absolute inset-0 -z-10 [background-image:radial-gradient(#d9d4fb_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />
      {["-left-32 -top-32 bg-[#ddd6fe]", "-bottom-40 left-1/3 bg-[#fce7f3]", "-right-32 top-10 bg-[#ccfbf1]"].map((blob, i) => (
        <motion.span
          key={blob}
          aria-hidden
          className={`absolute -z-10 h-[28rem] w-[28rem] rounded-full opacity-70 blur-3xl ${blob}`}
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 10 + i * 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="mx-auto grid w-full max-w-[84rem] items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div className="text-center lg:text-left">
          <motion.p {...rise(0)} className="mb-5 inline-block rounded-full border border-[#ddd6fe] bg-white px-4 py-1.5 text-sm font-semibold text-[#0055cc] shadow-sm">
            Task manager for you and your team
          </motion.p>
          <motion.h1 {...rise(0.1)} className="text-5xl font-extrabold leading-[1.1] tracking-tight text-gray-900 md:text-6xl xl:text-7xl">
            Plan it. Do it.
            <br />
            <span className="relative inline-block text-[#0055cc]">
              Cross it off.
              <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-4 w-full">
                <motion.path d="M4 14C70 4 150 4 296 10" fill="none" stroke="#1d7aed" strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9, duration: 0.9 }} />
              </svg>
            </span>
          </motion.h1>
          <motion.p {...rise(0.25)} className="mx-auto mt-7 max-w-lg text-xl text-gray-500 lg:mx-0">
            Get everything out of your head and onto one clear list, then enjoy ticking it off.
          </motion.p>
          <motion.div {...rise(0.4)} className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
            <Link href="/register" className="brand-gradient group flex items-center gap-2 rounded-full px-8 py-3.5 font-bold text-white shadow-lg shadow-[#0c66e4]/30 transition hover:-translate-y-0.5">
              Get started free
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#how" className="rounded-full border border-gray-200 bg-white px-8 py-3.5 font-semibold text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-[#0c66e4]">
              See how it works
            </a>
          </motion.div>
        </div>

        <Notepad />
      </div>
    </div>
  );
}

export default HeroBanner;
