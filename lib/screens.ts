export const screens = {
  "sign-in": { title: "Welcome back.", intro: "Sign in to your learning profile.", submit: "Sign in" },
  register: { title: "Create an account.", intro: "Start your personal learning record.", submit: "Create account" },
  verify: { title: "Verify your email.", intro: "Enter the verification code from your signup email.", submit: "Verify email" },
  resend: { title: "Get a new code.", intro: "We’ll send a fresh verification code to your signup address.", submit: "Send verification code" },
  "forgot-password": { title: "Forgot your password?", intro: "Enter your account email to request a recovery code.", submit: "Send recovery code" },
  "reset-password": { title: "Reset your password.", intro: "Use the code in your recovery email to choose a new password.", submit: "Save new password" },
} as const;
export type Screen = keyof typeof screens;
