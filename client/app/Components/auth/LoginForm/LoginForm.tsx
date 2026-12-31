"use client";
import { useUserContext } from "@/context/userContext";
import Link from "next/link";
import { Mail, Lock } from "lucide-react";
import React, { useState } from "react";
import AuthField, { FormError, SubmitButton, authLink, emailError } from "../AuthField/AuthField";

function LoginForm() {
  const { loginUser, userState, handlerUserInput } = useUserContext();
  const { email, password } = userState;
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (emailError(email) || !password) return;
    setBusy(true);
    setFailed((await loginUser(e)) ?? "");
    setBusy(false);
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <FormError>{failed}</FormError>
      <AuthField id="email" icon={Mail} label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => handlerUserInput("email")(e)} error={tried ? emailError(email) : ""} />
      <AuthField id="password" icon={Lock} label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => handlerUserInput("password")(e)} error={tried && !password ? "Enter your password." : ""} />
      <Link href="/forgot-password" className={`-mt-1 self-end text-sm ${authLink}`}>
        Forgot password?
      </Link>
      <SubmitButton busy={busy} disabled={!email || !password}>Log in</SubmitButton>
    </form>
  );
}

export default LoginForm;
