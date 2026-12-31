"use client";
import { appLink } from "@/utils/links";
import { useEvents } from "@/context/eventsContext";
import { Notification as Item } from "@/utils/types";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, FolderKanban } from "lucide-react";
import moment from "moment";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import useNotifications from "@/hooks/useNotifications";
import { EmptyState, Skeleton } from "../ui/Page";

function NotificationDropdown() {
  const listen = useEvents();
  const router = useRouter();
  const { items, unread, loading, read } = useNotifications();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      listen((event) => {
        // desktop alert only while the tab is in the background
        if (event.type !== "notification" || !document.hidden) return;
        if ("Notification" in window && window.Notification.permission === "granted") {
          new window.Notification("Taskfyer", { body: event.notification.text, icon: "/logo.png" });
        }
      }),
    [listen]
  );

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const visit = (item: Item) => {
    setOpen(false);
    if (!item.read) read(`${item._id}/read`);
    router.push(appLink(item.link));
  };

  return (
    <div ref={box} className="relative">
      <button type="button" className="btn-icon relative" onClick={() => setOpen(!open)} aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-600 px-1 text-[0.65rem] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed left-3 right-3 top-14 z-[55] flex max-h-[70vh] flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-lg sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-96"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <div className="flex h-11 flex-shrink-0 items-center justify-between border-b border-slate-100 px-4">
              <p className="section-title">Notifications</p>
              {unread > 0 && (
                <button type="button" className="text-xs font-medium text-emerald-600 hover:underline" onClick={() => read("read")}>
                  Mark all read
                </button>
              )}
            </div>
            <div className="min-h-0 overflow-y-auto">
              {loading && <div className="flex flex-col gap-2 p-4"><Skeleton className="h-10" /><Skeleton className="h-10" /></div>}
              {!loading && items.length === 0 && <EmptyState icon={BellOff} title="No notifications" text="Invites, mentions and assignments show up here." />}
              {items.map((item) => (
                <button key={item._id} type="button" onClick={() => visit(item)} className={`flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left last:border-0 hover:bg-slate-50 ${item.read ? "" : "bg-emerald-50/60"}`}>
                  <span className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${item.read ? "bg-slate-100 text-slate-400" : "bg-emerald-100 text-emerald-600"}`}>
                    <FolderKanban size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block break-words text-sm ${item.read ? "text-slate-500" : "font-medium text-slate-900"}`}>{item.text}</span>
                    <span className="block text-xs text-slate-400">{moment(item.updatedAt).fromNow()}</span>
                  </span>
                  {!item.read && <span aria-label="Unread" className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-emerald-700" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NotificationDropdown;
