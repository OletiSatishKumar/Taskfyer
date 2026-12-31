"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// open overlays, newest last: only that one reacts to the keyboard
const stack: object[] = [];

interface Props {
  label: string;
  variant?: "panel" | "dialog" | "left" | "palette";
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}

const layouts = {
  panel: { wrap: "justify-end", box: "h-full w-full max-w-[30rem] border-l", from: { x: "100%" } },
  left: { wrap: "justify-start", box: "h-full w-[17rem] max-w-[85%] border-r", from: { x: "-100%" } },
  dialog: { wrap: "items-center justify-center p-4", box: "w-full max-w-md rounded border", from: { opacity: 0, scale: 0.97 } },
  palette: { wrap: "items-start justify-center p-4 pt-[10vh]", box: "w-full max-w-xl rounded border", from: { opacity: 0, y: -8 } },
};

// backdrop, Escape, focus trap and focus return for panels and dialogs
function Overlay({ label, variant = "dialog", onClose, className = "", children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;
  const layout = layouts[variant];

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const me = {};
    stack.push(me);
    const before = document.activeElement as HTMLElement | null;
    if (!box.current?.contains(document.activeElement)) {
      (box.current?.querySelector<HTMLElement>("[data-autofocus]") ?? box.current)?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key !== "Tab" || !box.current) return;
      const items = Array.from(box.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      const inside = box.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(me), 1);
      before?.focus?.();
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <motion.div
      className={`fixed inset-0 z-[60] flex bg-slate-900/30 ${layout.wrap}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onMouseDown={(e) => e.target === e.currentTarget && close.current()}
    >
      <motion.div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`flex max-h-full flex-col overflow-hidden border-slate-200 bg-white text-slate-900 shadow-xl outline-none ${layout.box} ${className}`}
        initial={layout.from}
        animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
        transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}

export function OverlayHeader({ title, note, onClose }: { title: string; note?: React.ReactNode; onClose: () => void }) {
  return (
    <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
      <div className="min-w-0">
        <h2 className="text-base font-semibold">{title}</h2>
        {note && <p className="truncate text-xs text-slate-500">{note}</p>}
      </div>
      <button type="button" className="btn-icon -mr-2" onClick={onClose} aria-label="Close">
        <X size={18} />
      </button>
    </div>
  );
}

export default Overlay;
