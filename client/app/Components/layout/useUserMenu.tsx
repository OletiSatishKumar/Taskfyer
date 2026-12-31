"use client";
import { useUserContext } from "@/context/userContext";
import { LogOut, Settings, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { MenuItem } from "../ui/Menu";

export default function useUserMenu() {
  const { user, logoutUser } = useUserContext();
  const router = useRouter();
  const external = (url: string) => () => window.open(url, "_blank", "noopener,noreferrer");

  const items: (MenuItem | "divider")[] = [
    { label: "Profile", icon: <UserRound size={15} />, onSelect: () => router.push("/profile") },
    { label: "Settings", icon: <Settings size={15} />, onSelect: () => router.push("/settings") },
    "divider",
    { label: "GitHub", icon: <i className="fa-brands fa-github w-[15px] text-center" />, onSelect: external("https://github.com/OletiSatish") },
    { label: "LinkedIn", icon: <i className="fa-brands fa-linkedin w-[15px] text-center" />, onSelect: external("https://in.linkedin.com/in/satisholeti") },
    "divider",
    { label: "Log out", icon: <LogOut size={15} />, danger: true, onSelect: logoutUser },
  ];

  const header = (
    <>
      <p className="truncate font-semibold text-slate-900">{user.name}</p>
      <p className="truncate text-xs text-slate-500">{user.email}</p>
    </>
  );

  return { user, items, header };
}
