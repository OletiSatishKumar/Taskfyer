"use client";
import { github, profile } from "@/utils/Icons";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how" },
      { label: "Who it's for", href: "#who" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Sign up", href: "/register" },
      { label: "Reset password", href: "/forgot-password" },
    ],
  },
];

const social = [
  { label: "GitHub", icon: github, href: "https://github.com/OletiSatish" },
  { label: "LinkedIn", icon: profile, href: "https://in.linkedin.com/in/satisholeti" },
];

function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-orange-100 bg-orange-50 text-zinc-600">
      <motion.span
        aria-hidden
        className="brand-fill absolute inset-x-0 top-0 h-1"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4 }}
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto grid max-w-[90rem] gap-10 px-5 lg:px-12 py-12 md:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white p-1.5">
              <Image src="/logo.png" width={48} height={48} alt="" />
            </span>
            <span className="text-2xl font-bold text-zinc-900">Taskfyer</span>
          </div>
          <p className="mt-4 max-w-sm">
            A task manager for you and your team. Keep your to-dos, deadlines and projects in one
            simple place.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="mb-4 font-bold text-zinc-900">{column.title}</h3>
            <ul className="flex flex-col gap-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-block transition hover:translate-x-1 hover:text-orange-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-4 font-bold text-zinc-900">Connect</h3>
          <div className="flex gap-3">
            {social.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-orange-200 bg-white text-xl text-orange-600 transition hover:-translate-y-1 hover:border-transparent hover:bg-orange-600 hover:text-white"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      <p className="border-t border-orange-100 px-5 lg:px-12 py-6 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} Taskfyer. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
