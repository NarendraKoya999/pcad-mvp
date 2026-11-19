"use client";

import { useActionState } from "react";
import Link from "next/link";
import { forgot, register, resend, resetPassword, signIn, verify } from "@/app/actions";
import { screens, type Screen } from "@/lib/screens";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

const actions = { "sign-in": signIn, register, verify, resend, "forgot-password": forgot, "reset-password": resetPassword };

export function AccountForm({ screen }: { screen: Screen }) {
  const [state, action, pending] = useActionState(actions[screen], {});
  const newPassword = screen === "register" || screen === "reset-password";
  return <>
    <form action={action} className="stack">
      <Field name="email" type="email" autoComplete="email" label="Email address" error={state.fields?.email} />
      {(screen === "verify" || screen === "reset-password") &&
        <Field name="code" label={screen === "verify" ? "Verification code" : "Recovery code"}
          autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" maxLength={10} error={state.fields?.code} />}
      {(newPassword || screen === "sign-in") &&
        <Field name="password" type="password" label={screen === "reset-password" ? "New password" : "Password"}
          autoComplete={newPassword ? "new-password" : "current-password"} minLength={newPassword ? 8 : 1}
          maxLength={newPassword ? 128 : undefined} hint={newPassword ? "Use at least 8 characters." : undefined}
          error={state.fields?.password} />}
      {screen === "sign-in" && <Link className="text-link self-start" href="/forgot-password">Forgot password?</Link>}
      <Submit pending={pending}>{screens[screen].submit}</Submit>
      <FormStatus state={state} />
    </form>
    <nav className="form-nav" aria-label="Account options">
      {screen === "sign-in" ? <p>New to PCAD? <Link href="/register">Create an account</Link></p> :
        <Link href="/sign-in">Back to sign in</Link>}
      {screen === "verify" && <Link href="/resend">Request a new verification code</Link>}
      {screen === "reset-password" && <Link href="/forgot-password">Request a new recovery code</Link>}
    </nav>
  </>;
}
