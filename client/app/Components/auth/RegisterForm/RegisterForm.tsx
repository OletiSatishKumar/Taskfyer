"use client";
import { useUserContext } from "@/context/userContext";
import { User, Mail, Lock } from "lucide-react";
import React, { useState } from "react";
import AuthField, { FormError, SubmitButton, emailError, passwordError } from "../AuthField/AuthField";

function RegisterForm() {
  const { registerUser, userState, handlerUserInput } = useUserContext();
  const { name, email, password } = userState;
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name?.trim() || emailError(email) || passwordError(password)) return;
    setBusy(true);
    setFailed((await registerUser(e)) ?? "");
    setBusy(false);
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <FormError>{failed}</FormError>
      <AuthField id="name" icon={User} label="Full name" autoComplete="name" placeholder="John Doe" value={name || ""} onChange={(e) => handlerUserInput("name")(e)} error={tried && !name?.trim() ? "Enter your name." : ""} />
      <AuthField id="email" icon={Mail} label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => handlerUserInput("email")(e)} error={tried ? emailError(email) : ""} />
      <AuthField id="password" icon={Lock} label="Password" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={password} onChange={(e) => handlerUserInput("password")(e)} error={tried ? passwordError(password) : ""} />
      <SubmitButton busy={busy} disabled={!name || !email || !password}>Create account</SubmitButton>
    </form>
  );
}

export default RegisterForm;
