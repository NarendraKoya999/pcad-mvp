import Link from "next/link";
import type { FormState } from "@/lib/forms";

export function FormStatus({ state }: { state: FormState }) {
  return <>
    {state.error && <p role="alert" className="notice error">{state.error}</p>}
    {state.message && <p role="status" className="notice">{state.message}</p>}
    {state.next && <Link className="text-link" href={state.next.href}>{state.next.label} →</Link>}
  </>;
}

export function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return <button type="submit" className="primary" disabled={pending}>
    {pending ? "Please wait…" : children}
    {!pending && <span aria-hidden="true">→</span>}
  </button>;
}
