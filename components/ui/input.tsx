import type { ComponentProps } from "react";

// Adapted from the shadcn/ui Input for the PCAD form palette.
export function Input({ className = "", type, ...props }: ComponentProps<"input">) {
  return <input type={type} data-slot="input"
    className={`w-full min-w-0 rounded-md border px-3.5 py-2.5 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props} />;
}
