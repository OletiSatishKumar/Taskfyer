import AuthShell from "../Components/auth/AuthShell/AuthShell";
import Link from "next/link";
import { authLink } from "../Components/auth/AuthField/AuthField";
import React from "react";
import ForgotPasswordForm from "../Components/auth/ForgotPasswordForm/ForgotPasswordForm";

function page() {
  return (
    <AuthShell
      title="Forgot password?"
      subtitle={<>We&apos;ll email you a reset link.</>}
      footer={<>Remembered it? <Link href="/login" className={authLink}>Log in</Link></>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

export default page;
