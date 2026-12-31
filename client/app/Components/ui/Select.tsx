"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import React, { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import usePopup from "./usePopup";

export interface SelectOption {
  id: string;
  label: string;
}

interface Props {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  // only needed when no <label> wraps the dropdown
  label?: string;
  className?: string;
  disabled?: boolean;
}

// focus stays on the button, so a panel's focus trap keeps working while the list is open
function Select({ value, options, onChange, label, className = "", disabled }: Props) {
  const { at, open, button, card, show, hide } = usePopup(disabled);
  const [active, setActive] = useState(0);
  const id = useId();
  const selected = options.findIndex((o) => o.id === value);

  const reveal = () => {
    setActive(Math.max(0, selected));
    show(Math.min(options.length * 34 + 14, 288), 224);
  };

  const pick = (index: number) => {
    hide();
    const option = options[index];
    if (option && option.id !== value) onChange(option.id);
  };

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
    const last = options.length - 1;
    const moves: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    // a letter jumps to the next option that starts with it
    const match =
      e.key.length === 1 && e.key !== " "
        ? options.map((_, i) => (active + 1 + i) % options.length).find((i) => options[i].label.toLowerCase().startsWith(e.key.toLowerCase()))
        : undefined;
    const next = moves[e.key] ?? match;
    if (next === undefined && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault();
    // Escape closes the list only, not the panel around it
    e.stopPropagation();
    if (next !== undefined) setActive(next);
    else if (e.key === "Escape") hide();
    else pick(active);
  };

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        disabled={disabled}
        className={`input flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
        onClick={() => {
          button.current!.focus();
          if (open) hide();
          else reveal();
        }}
        onKeyDown={onKeyDown}
        onBlur={hide}
      >
        {/* every label takes the same cell, so the width fits the longest one and does not jump */}
        <span className="grid min-w-0 flex-1">
          {options.map((o) => (
            <span key={o.id} aria-hidden={o.id !== value} className={`col-start-1 row-start-1 truncate ${o.id === value ? "" : "invisible"}`}>
              {o.label}
            </span>
          ))}
        </span>
        <ChevronDown size={15} className={`flex-shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={card}
                id={`${id}-list`}
                role="listbox"
                aria-label={label}
                style={at!}
                className="fixed z-[70] overflow-y-auto rounded border border-slate-200 bg-white p-1.5 text-sm text-slate-700 shadow-lg"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                // keeps focus on the button, so blur does not close the list first
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => e.stopPropagation()}
              >
                {options.map((o, i) => (
                  <div
                    key={o.id}
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={o.id === value}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-1.5 ${i === active ? "bg-slate-100" : ""} ${o.id === value ? "font-medium text-emerald-700" : ""}`}
                    onMouseMove={() => setActive(i)}
                    onClick={() => pick(i)}
                  >
                    <span className="truncate">{o.label}</span>
                    <Check size={15} className={`flex-shrink-0 ${o.id === value ? "" : "invisible"}`} />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default Select;
