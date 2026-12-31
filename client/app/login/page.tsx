"use client";
import AuthShell from "../Components/auth/AuthShell/AuthShell";
import Link from "next/link";
import { authLink } from "../Components/auth/AuthField/AuthField";
import React, { useEffect } from "react";
import LoginForm from "../Components/auth/LoginForm/LoginForm";
import { useUserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";

function page() {
  const { user } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    // redirect to home page if user is already logged in
    if (user && user._id) {
      router.push(sessionStorage.getItem("afterLogin") || "/");
    }
  }, [user, router]);

  // return null or a loading spinner/indicator
  if (user && user._id) {
    return null;
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your tasks."
      footer={<>Don&apos;t have an account? <Link href="/register" className={authLink}>Sign up</Link></>}
    >
      <LoginForm />
    </AuthShell>
  );
}

export default page;
