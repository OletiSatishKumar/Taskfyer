"use client";
import { useUserContext } from "@/context/userContext";
import { Mail } from "lucide-react";
import React, { useState } from "react";
import AuthField, { SubmitButton, emailError } from "../AuthField/AuthField";

function ForgotPasswordForm() {
  const { forgotPasswordEmail } = useUserContext();
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (emailError(email)) return;
    setBusy(true);
    await forgotPasswordEmail(email);
    setBusy(false);
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <AuthField id="email" icon={Mail} label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={tried ? emailError(email) : ""} />
      <SubmitButton busy={busy} disabled={!email}>Send reset link</SubmitButton>
    </form>
  );
}

export default ForgotPasswordForm;
