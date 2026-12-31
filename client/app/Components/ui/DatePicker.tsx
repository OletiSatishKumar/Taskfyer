"use client";
import { DAY, today } from "@/utils/tasks";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import moment from "moment";
import React, { useId, useState } from "react";
import { createPortal } from "react-dom";
import usePopup from "./usePopup";

interface Props {
  // YYYY-MM-DD, or "" for no date
  value: string;
  onChange: (value: string) => void;
  // only needed when no <label> wraps the picker
  label?: string;
}

// focus stays on the button, so a panel's focus trap keeps working while the calendar is open
function DatePicker({ value, onChange, label }: Props) {
  const { at, open, button, card, show, hide } = usePopup();
  // the highlighted day, which also decides the month on screen
  const [active, setActive] = useState(value);
  const id = useId();
  const shown = moment(active || today(), DAY);
  const start = shown.clone().startOf("month").startOf("week");
  // always six weeks, so the card keeps its height from month to month
  const days = Array.from({ length: 42 }, (_, i) => start.clone().add(i, "days"));

  const reveal = () => {
    setActive(value || today());
    show(350, 320);
  };
  const pick = (day: string) => {
    hide();
    onChange(day);
  };
  const move = (amount: number, unit: "day" | "month") => setActive(shown.clone().add(amount, unit).format(DAY));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        reveal();
      }
      return;
    }
    if (e.key === "Tab") return hide();
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-1, "day"),
      ArrowRight: () => move(1, "day"),
      ArrowUp: () => move(-7, "day"),
      ArrowDown: () => move(7, "day"),
      PageUp: () => move(-1, "month"),
      PageDown: () => move(1, "month"),
      Home: () => setActive(shown.clone().startOf("week").format(DAY)),
      End: () => setActive(shown.clone().endOf("week").format(DAY)),
      Enter: () => pick(active),
      " ": () => pick(active),
      Escape: hide,
    };
    if (!keys[e.key]) return;
    e.preventDefault();
    // Escape closes the calendar only, not the panel around it
    e.stopPropagation();
    keys[e.key]();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-card` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className="input flex cursor-pointer items-center justify-between gap-2 text-left"
        onClick={() => {
          button.current!.focus();
          if (open) hide();
          else reveal();
        }}
        onKeyDown={onKeyDown}
        onBlur={hide}
      >
        <span className={`truncate ${value ? "" : "text-slate-400"}`}>{value ? moment(value, DAY).format("ddd, D MMM YYYY") : "Pick a date"}</span>
        <Calendar size={16} className="flex-shrink-0 text-slate-400" />
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={card}
                id={`${id}-card`}
                role="dialog"
                aria-label="Choose a date"
                style={at!}
                className="fixed z-[70] overflow-y-auto rounded border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-lg"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                // keeps focus on the button, so blur does not close the calendar first
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-2 flex items-center justify-between">
                  <button type="button" tabIndex={-1} className="btn-icon" aria-label="Previous month" onClick={() => move(-1, "month")}>
                    <ChevronLeft size={18} />
                  </button>
                  <span className="font-semibold text-slate-900" aria-live="polite">{shown.format("MMMM YYYY")}</span>
                  <button type="button" tabIndex={-1} className="btn-icon" aria-label="Next month" onClick={() => move(1, "month")}>
                    <ChevronRight size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-7 text-center text-xs font-medium text-slate-400">
                  {moment.weekdaysMin(true).map((name) => <span key={name} className="py-1.5">{name}</span>)}
                </div>
                <div role="grid" className="grid grid-cols-7 gap-y-0.5">
                  {days.map((date) => {
                    const day = date.format(DAY);
                    const chosen = day === value;
                    return (
                      <div
                        key={day}
                        id={`${id}-${day}`}
                        role="gridcell"
                        aria-label={date.format("D MMMM YYYY")}
                        aria-selected={chosen}
                        aria-current={day === today() ? "date" : undefined}
                        className={`mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${
                          chosen
                            ? "bg-emerald-700 font-semibold text-white"
                            : `hover:bg-slate-100 ${day === today() ? "font-semibold text-emerald-700" : date.isSame(shown, "month") ? "" : "text-slate-300"}`
                        } ${day === active && !chosen ? "bg-slate-100 ring-1 ring-inset ring-emerald-400" : ""}`}
                        onClick={() => pick(day)}
                      >
                        {date.date()}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default DatePicker;
