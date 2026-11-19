import { z } from "zod";

const address = z.email("Enter a valid email address.").max(254);
const email = z.string().trim().pipe(address);
const password = z.string().min(1, "Enter your password.");
const newPassword = z.string().min(8, "Use at least 8 characters.").max(128, "Use 128 characters or fewer.");
const code = z.string().trim().regex(/^\d{6,10}$/, "Enter the numeric code from your email.");
export const credentials = z.object({ email, password });
export const registration = z.object({ email, password: newPassword });
export const emailOnly = z.object({ email });
export const verification = z.object({ email, code });
export const replacement = z.object({ email, code, password: newPassword });
export const profileFields = z.object({
  display_name: z.string().trim().min(1, "Enter your display name.").max(120, "Use 120 characters or fewer."),
  timezone: z.string().trim().min(1, "Choose a timezone.").max(100),
});

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
  message?: string;
  next?: { href: string; label: string };
};

export function invalid(error: z.ZodError): FormState {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { fields };
}
