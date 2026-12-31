"use client";
import AuthShell from "../Components/auth/AuthShell/AuthShell";
import Link from "next/link";
import { authLink } from "../Components/auth/AuthField/AuthField";
import React, { useEffect } from "react";
import RegisterForm from "../Components/auth/RegisterForm/RegisterForm";
import { useUserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";

function page() {
  const { user } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    // redirect to home page if user is already logged in
    if (user && user._id) {
      router.push("/");
    }
  }, [user, router]);

  // return null or a loading spinner/indicator
  if (user && user._id) {
    return null;
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free to start. Takes a minute."
      footer={<>Already have an account? <Link href="/login" className={authLink}>Log in</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}

export default page;
