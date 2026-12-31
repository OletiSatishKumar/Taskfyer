"use client";
import { motion } from "framer-motion";
import { Check, Flag, Plus, UserCheck } from "lucide-react";
import React from "react";
import useTick from "./useTick";

const stations = [
  { icon: Plus, label: "Added", note: "New task", x: 12.5, y: 62 },
  { icon: Flag, label: "Prioritised", note: "Marked high", x: 37.5, y: 34 },
  { icon: UserCheck, label: "Assigned", note: "Owner picked", x: 62.5, y: 62 },
  { icon: Check, label: "Done", note: "Completed!", x: 87.5, y: 34 },
];
const colors = ["#ea580c", "#f97316", "#c2410c", "#f59e0b"];

// one sample task travelling from added to done
function Journey() {
  const step = useTick(stations.length, 2000);
  const done = step === stations.length - 1;

  return (
    <div aria-hidden className="relative mx-auto h-[28rem] w-full md:h-[24rem] max-w-[84rem]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M12.5 62C25 62 25 34 37.5 34S50 62 62.5 62S75 34 87.5 34" fill="none" stroke="#ffedd5" strokeWidth="6" vectorEffect="non-scaling-stroke" />
        <motion.path
          d="M12.5 62C25 62 25 34 37.5 34S50 62 62.5 62S75 34 87.5 34"
          fill="none"
          stroke="#ea580c"
          strokeWidth="2"
          strokeDasharray="6 8"
          vectorEffect="non-scaling-stroke"
          animate={{ strokeDashoffset: [0, -28] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {stations.map(({ icon: Icon, label, x, y }, i) => (
        <div key={label} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${x}%`, top: `${y}%` }}>
          <motion.span
            animate={{ scale: i === step ? 1.3 : 1 }}
            className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-white shadow-lg transition-colors duration-500 ${
              i <= step ? "brand-fill text-white" : "bg-white text-gray-400"
            }`}
          >
            <Icon size={22} />
          </motion.span>
          <span className="absolute top-16 whitespace-nowrap font-bold text-gray-700">{label}</span>
        </div>
      ))}

      <motion.div
        // phones have no room beside the stations, so the card waits below them
        className="absolute z-10 w-48 max-md:!left-1/2 max-md:!top-full"
        initial={false}
        animate={{ left: `${stations[step].x}%`, top: `${stations[step].y}%` }}
        transition={{ type: "spring", stiffness: 70, damping: 14 }}
      >
        <div className="absolute bottom-2 left-0 w-48 -translate-x-1/2 md:bottom-12 rounded-2xl border border-gray-100 bg-white p-3 text-center shadow-2xl">
          <p className={`text-xs font-bold md:text-base ${done ? "text-gray-400 line-through" : "text-gray-900"}`}>Launch website</p>
          <p className="mt-1 text-xs font-semibold text-[#c2410c] md:text-sm">{stations[step].note}</p>
        </div>
        {done &&
          Array.from({ length: 18 }, (_, i) => (
            <motion.span
              key={i}
              className="absolute h-2 w-2 rounded-sm"
              style={{ background: colors[i % colors.length] }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: Math.cos(i * 0.35 * Math.PI) * 110, y: Math.sin(i * 0.35 * Math.PI) * 90 - 60, rotate: 260, opacity: 0 }}
              transition={{ duration: 1.3, delay: 0.5, ease: "easeOut" }}
            />
          ))}
      </motion.div>
    </div>
  );
}

export default Journey;
