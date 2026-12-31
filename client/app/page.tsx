"use client";
import { useUserContext } from "@/context/userContext";
import Landing from "./Components/Landing/Landing";
import Overview from "./Components/dashboard/Overview";

export default function Home() {
  const { user, authChecked } = useUserContext();

  if (!user._id) return authChecked ? <Landing /> : null;

  return <Overview />;
}
