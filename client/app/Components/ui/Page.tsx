"use client";
import { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import React from "react";
import { isActive, navGroups } from "../layout/nav";

// pages start right beside the sidebar and follow it when it opens or closes
export function Page({ narrow = false, className = "", children }: { narrow?: boolean; className?: string; children: React.ReactNode }) {
  return <div className={`stagger w-full px-4 py-6 md:px-8 md:py-8 ${narrow ? "max-w-3xl" : ""} ${className}`}>{children}</div>;
}

// banner colours for the status pages; every other page keeps the default
const banners: Record<string, string> = {
  "/pending": "hero-slate",
  "/in-progress": "hero-amber",
  "/overdue": "hero-red",
};

// the banner on top of a page, with the icon its sidebar entry has
export function PageHeader({ title, note, children }: { title: React.ReactNode; note?: React.ReactNode; children?: React.ReactNode }) {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const Icon = navGroups.flatMap((group) => group.items).find((item) => isActive(pathname, item.href))?.icon;
  return (
    <div className={`hero relative isolate mb-5 flex flex-wrap items-center gap-4 overflow-hidden rounded-lg p-5 text-white ${banners[pathname] ?? ""}`}>
      {Icon && (
        <span aria-hidden className="bob flex h-12 w-12 flex-shrink-0 items-center justify-center rounded bg-white/20 ring-1 ring-white/30">
          <Icon size={24} />
        </span>
      )}
      <div className="min-w-0 flex-1 basis-40">
        <h1 className="break-words text-2xl font-bold tracking-tight">{title}</h1>
        {note && <p className="mt-0.5 text-sm text-white/90">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children, compact }: { icon: LucideIcon; title: string; text?: string; children?: React.ReactNode; compact?: boolean }) {
  return (
    <div className={`flex flex-col items-center px-4 text-center ${compact ? "py-4" : "py-10"}`}>
      <span className={`bob relative flex items-center justify-center rounded-full bg-emerald-600 text-white ${compact ? "mb-2 h-9 w-9" : "mb-4 h-16 w-16"}`}>
        {!compact && <span aria-hidden className="absolute inset-0 -z-10 animate-ping rounded-full bg-emerald-300/40 [animation-duration:2.5s]" />}
        <Icon size={compact ? 18 : 28} />
      </span>
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-sm bg-slate-200/70 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <Page>
      <div role="status" aria-label="Loading" className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    </Page>
  );
}
