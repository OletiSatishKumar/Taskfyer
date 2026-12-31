"use client";
import { SubmitButton } from "@/app/Components/auth/AuthField/AuthField";
import AuthShell from "@/app/Components/auth/AuthShell/AuthShell";
import { useUserContext } from "@/context/userContext";
import React, { useState } from "react";

function VerifyEmailPage({ params: { verificationToken } }: { params: { verificationToken: string } }) {
  const { verifyUser } = useUserContext();
  const [busy, setBusy] = useState(false);

  return (
    <AuthShell title="Verify your account" subtitle="Confirm your email address to finish setting up.">
      <SubmitButton
        type="button"
        busy={busy}
        onClick={async () => {
          setBusy(true);
          await verifyUser(verificationToken);
          setBusy(false);
        }}
      >
        Verify email
      </SubmitButton>
    </AuthShell>
  );
}

export default VerifyEmailPage;
