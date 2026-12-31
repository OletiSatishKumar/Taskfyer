"use client";
import { useSearchParams } from "next/navigation";
import AuthField, { SubmitButton, authLink, passwordError } from "@/app/Components/auth/AuthField/AuthField";
import AuthShell from "@/app/Components/auth/AuthShell/AuthShell";
import { useUserContext } from "@/context/userContext";
import Link from "next/link";
import { Lock } from "lucide-react";
import React, { Suspense, useState } from "react";

function ResetPasswordPage() {
  const resetToken = useSearchParams().get("token") ?? "";
  const { resetPassword } = useUserContext();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const mismatch = password !== confirm ? "The passwords do not match." : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (passwordError(password) || mismatch) return;
    setBusy(true);
    await resetPassword(resetToken, password);
    setBusy(false);
  };

  return (
    <AuthShell title="Reset your password" subtitle="Choose a new password." footer={<Link href="/login" className={authLink}>Back to log in</Link>}>
      <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
        <AuthField id="password" icon={Lock} label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={tried ? passwordError(password) : ""} />
        <AuthField id="confirmPassword" icon={Lock} label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={tried ? mismatch : ""} />
        <SubmitButton busy={busy}>Reset password</SubmitButton>
      </form>
    </AuthShell>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ResetPasswordPage />
    </Suspense>
  );
}
