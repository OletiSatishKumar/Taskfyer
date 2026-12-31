"use client";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface Props {
  title: string;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

function AuthShell({ title, subtitle, footer, children }: Props) {
  return (
    <main className="flex min-h-full w-full flex-col bg-slate-50 text-slate-900">
      <header className="flex h-16 flex-shrink-0 items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" width={32} height={32} alt="" className="h-8 w-8" priority />
          <span className="text-lg font-bold">Taskfyer</span>
        </Link>
        <Link href="/" className="btn-ghost">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16 pt-4">
        <div className="stagger w-full max-w-sm">
          <div className="card p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <p className="mt-4 text-center text-sm text-slate-500">{footer}</p>}
        </div>
      </div>
    </main>
  );
}

export default AuthShell;
