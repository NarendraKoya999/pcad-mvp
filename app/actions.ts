"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sessionClient, recoveryClient } from "@/lib/supabase/server";
import { credentials, emailOnly, invalid, profileFields, registration, replacement, verification, type FormState } from "@/lib/forms";

function failure(error: { status?: number }, fallback: string): FormState {
  if (error.status === 429) return { error: "Too many attempts. Wait a little and try again." };
  if (!error.status || error.status >= 500) return { error: "The account service is unavailable. Try again shortly." };
  return { error: fallback };
}

const verifyNext = { href: "/verify", label: "Enter verification code" };
const resetNext = { href: "/reset-password", label: "Enter recovery code" };

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const db = await sessionClient("write");
  const { error } = await db.auth.signInWithPassword(input.data);
  if (error?.code === "email_not_confirmed") return { error: "Confirm your email before signing in.", next: verifyNext };
  if (error) return failure(error, "Check your email address and password and try again.");
  redirect("/dashboard");
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const input = registration.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const db = await sessionClient("write");
  const { data, error } = await db.auth.signUp(input.data);
  if (error && error.code !== "user_already_exists") return failure(error, "Registration could not be completed. Check your details and try again.");
  if (data.session) redirect("/dashboard");
  return { message: "Check your inbox for a verification code. If you already have an account, you can sign in.", next: verifyNext };
}

export async function resend(_: FormState, form: FormData): Promise<FormState> {
  const input = emailOnly.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const db = await sessionClient("write");
  const { error } = await db.auth.resend({ type: "signup", email: input.data.email });
  if (error && (error.status === 429 || !error.status || error.status >= 500)) return failure(error, "");
  return { message: "If your account needs confirmation, check your inbox for a new code.", next: verifyNext };
}

export async function verify(_: FormState, form: FormData): Promise<FormState> {
  const input = verification.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const db = await sessionClient("write");
  const { error } = await db.auth.verifyOtp({ email: input.data.email, token: input.data.code, type: "signup" });
  if (error) return failure(error, "That code is invalid or expired. Request a new verification code.");
  redirect("/dashboard");
}

export async function forgot(_: FormState, form: FormData): Promise<FormState> {
  const input = emailOnly.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const { error } = await recoveryClient().auth.resetPasswordForEmail(input.data.email);
  if (error && (error.status === 429 || !error.status || error.status >= 500)) return failure(error, "");
  return { message: "If an account exists for this address, you’ll receive a recovery code.", next: resetNext };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const input = replacement.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const { email, code, password } = input.data;
  const db = recoveryClient();
  const verified = await db.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (verified.error) return failure(verified.error, "That recovery code is invalid or expired. Request a new code.");
  const { error } = await db.auth.updateUser({ password });
  if (error) return { ...failure(error, "Choose a different password and request a new recovery code."), next: { href: "/forgot-password", label: "Request a new recovery code" } };
  await db.auth.signOut({ scope: "global" });
  redirect("/sign-in?reset=done");
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const input = profileFields.safeParse(Object.fromEntries(form));
  if (!input.success) return invalid(input.error);
  const db = await sessionClient("write");
  const { data, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) return failure(authError, "");
  if (!data.user) redirect("/sign-in");
  // The database supplies auth.uid() and checks ownership even on a retried insert.
  const { error } = await db.from("profiles").upsert(input.data, { onConflict: "id" });
  if (error?.code === "23514") return { fields: { timezone: "Choose a valid timezone." } };
  if (error) return { error: "Your profile could not be saved. Your entries are still here for another try." };
  revalidatePath("/profile");
  return { message: "Profile saved." };
}

export async function signOut(_: FormState): Promise<FormState> {
  const db = await sessionClient("write");
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) return failure(error, "Sign-out could not be completed. Try again.");
  redirect("/sign-in");
}
