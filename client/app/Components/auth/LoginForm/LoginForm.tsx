"use client";
import { useUserContext } from "@/context/userContext";
import Link from "next/link";
import { Mail, Lock } from "lucide-react";
import React, { useState } from "react";
import AuthField, { FormError, SubmitButton, authLink, emailError, passwordError } from "../AuthField/AuthField";

function LoginForm() {
  const { loginUser, userState, handlerUserInput } = useUserContext();
  const { email, password } = userState;
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [mustChange, setMustChange] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const newError = !mustChange ? "" : passwordError(newPassword) || (newPassword === password ? "Choose a different password." : "");
  const confirmError = mustChange && confirm !== newPassword ? "Passwords do not match." : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (emailError(email) || !password || (mustChange && (newError || confirmError))) return;
    setBusy(true);
    const result = await loginUser(e, mustChange ? newPassword : undefined);
    if (result?.mustChangePassword) {
      setMustChange(true);
      setTried(false);
      setFailed("");
    } else setFailed(result ?? "");
    setBusy(false);
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <FormError>{failed}</FormError>
      {mustChange && <p role="status" className="rounded-sm bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Choose a new password to finish signing in.</p>}
      <AuthField id="email" icon={Mail} label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => handlerUserInput("email")(e)} error={tried ? emailError(email) : ""} />
      <AuthField id="password" icon={Lock} label={mustChange ? "Generated password (from the email)" : "Password"} type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => handlerUserInput("password")(e)} error={tried && !password ? "Enter your password." : ""} />
      {mustChange && <AuthField id="newPassword" icon={Lock} label="New password" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} error={tried ? newError : ""} />}
      {mustChange && <AuthField id="confirmPassword" icon={Lock} label="Confirm password" type="password" autoComplete="new-password" placeholder="Type the new password again" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={tried ? confirmError : ""} />}
      <Link href="/forgot-password" className={`-mt-1 self-end text-sm ${authLink}`}>
        Forgot password?
      </Link>
      <SubmitButton busy={busy} disabled={!email || !password || (mustChange && (!newPassword || !confirm))}>{mustChange ? "Save password and log in" : "Log in"}</SubmitButton>
    </form>
  );
}

export default LoginForm;
