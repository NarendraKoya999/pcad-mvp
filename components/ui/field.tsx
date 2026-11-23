"use client";

import { useState, type ComponentProps } from "react";

import { Input } from "./input";

export function Field({ label, error, hint, required = true, defaultValue = "", name, ...props }: ComponentProps<"input"> & {
  name: string; label: string; error?: string; hint?: string;
}) {
  const [value, setValue] = useState(String(defaultValue));
  return <div className="field">
    <label htmlFor={name}>{label}</label>
    {hint && <small id={name + "-hint"}>{hint}</small>}
    <Input {...props} id={name} name={name} required={required} value={value}
      onChange={event => setValue(event.target.value)} aria-invalid={!!error}
      aria-describedby={[hint && name + "-hint", error && name + "-error"].filter(Boolean).join(" ") || undefined} />
    {error && <small role="alert" className="field-error" id={name + "-error"}>{error}</small>}
  </div>;
}
