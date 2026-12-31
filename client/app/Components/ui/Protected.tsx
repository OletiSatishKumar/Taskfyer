"use client";
import { useUserContext } from "@/context/userContext";
import useRedirect from "@/hooks/useUserRedirect";
import React from "react";
import { PageSkeleton } from "./Page";

// sends visitors to the login page and shows nothing private meanwhile
function Protected({ children }: { children: React.ReactNode }) {
  useRedirect("/login");
  const { user } = useUserContext();
  return user._id ? <>{children}</> : <PageSkeleton />;
}

export default Protected;
