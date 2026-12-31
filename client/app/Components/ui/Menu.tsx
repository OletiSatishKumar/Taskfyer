"use client";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

interface Props {
  label: string;
  trigger: React.ReactNode;
  items: (MenuItem | "divider")[];
  header?: React.ReactNode;
  className?: string;
}

// a dropdown drawn over the page, so no scrolling container can clip it
function Menu({ label, trigger, items, header, className = "btn-icon" }: Props) {
  const [at, setAt] = useState<{ right: number; top?: number; bottom?: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const open = at !== null;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (open) return setAt(null);
    const box = button.current!.getBoundingClientRect();
    const below = window.innerHeight - box.bottom > 260;
    const right = Math.min(window.innerWidth - box.right, window.innerWidth - 232);
    setAt({
      right: Math.max(8, right),
      ...(below ? { top: box.bottom + 4 } : { bottom: window.innerHeight - box.top + 4 }),
    });
  };

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const outside = (e: Event) => {
      const target = e.target as Node;
      if (!list.current?.contains(target) && !button.current?.contains(target)) setAt(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setAt(null);
        button.current?.focus();
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const all = Array.from(list.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
      const step = e.key === "ArrowDown" ? 1 : -1;
      all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length]?.focus();
    };
    const away = () => setAt(null);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key, true);
    window.addEventListener("resize", away);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("resize", away);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" className={className} onClick={toggle} aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open}>
        {trigger}
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {at && (
              <motion.div
                ref={list}
                role="menu"
                aria-label={label}
                style={at}
                className="fixed z-[70] max-h-[70vh] w-56 overflow-y-auto rounded border border-slate-200 bg-white p-1 text-sm text-slate-700 shadow-lg"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                onClick={(e) => e.stopPropagation()}
              >
                {header && <div className="border-b border-slate-100 px-2.5 py-2">{header}</div>}
                {items.map((item, i) =>
                  item === "divider" ? (
                    <div key={i} className="my-1 border-t border-slate-100" />
                  ) : (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-left outline-none ${item.danger ? "text-red-600 hover:bg-red-50 focus:bg-red-50" : "hover:bg-slate-100 focus:bg-slate-100"}`}
                      onClick={() => {
                        setAt(null);
                        item.onSelect();
                      }}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default Menu;
