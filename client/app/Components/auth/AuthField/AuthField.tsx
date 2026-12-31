"use client";
import { Eye, EyeOff } from "lucide-react";
import React from "react";

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  icon?: React.ElementType;
}

function AuthField({ id, label, error, type = "text", icon: Icon, ...props }: Props) {
  const [show, setShow] = React.useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="group relative">
        {Icon && <Icon size={17} aria-hidden className="transition duration-300 group-focus-within:scale-125 group-focus-within:text-orange-600 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />}
        <input
          id={id}
          name={id}
          type={isPassword && show ? "text" : type}
          className={`input ${Icon ? "has-icon" : "!h-10"} ${isPassword ? "!pr-11" : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="btn-icon absolute right-1 top-1/2 !h-8 !w-8 -translate-y-1/2">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="shake text-xs text-red-600">{error}</p>}
    </div>
  );
}

export const emailError = (email: string) => (/^\S+@\S+\.\S+$/.test(email) ? "" : "Enter a valid email address.");
export const passwordError = (password: string) => (password.length >= 6 ? "" : "Use at least 6 characters.");

export function FormError({ children }: { children: React.ReactNode }) {
  return children ? <p role="alert" className="shake rounded-sm bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p> : null;
}

export function SubmitButton({ busy, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button type="submit" {...props} disabled={busy || props.disabled} className="btn-primary w-full">
      {busy && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {children}
    </button>
  );
}

export const authLink = "font-semibold text-orange-700 hover:underline";

export default AuthField;
