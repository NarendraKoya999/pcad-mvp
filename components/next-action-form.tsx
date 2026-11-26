"use client";

import { useActionState, useState } from "react";
import { saveNextAction } from "@/app/dashboard/actions";
import { Submit, FormStatus } from "./ui/form-status";

export function NextActionForm({ initial, version }: { initial: string; version: string }) {
  const [value, setValue] = useState(initial);
  const [state, action, pending] = useActionState(saveNextAction.bind(null, version), {});
  return <form action={action} className="stack next-action">
    <div className="field">
      <label htmlFor="next_action">My next learning action</label>
      <textarea id="next_action" name="next_action" rows={2} maxLength={500} value={value}
        onChange={e => setValue(e.target.value)} placeholder="What do you want to do next?"
        aria-invalid={!!state.fields?.next_action} aria-describedby={state.fields?.next_action ? "action-error" : undefined} />
      {state.fields?.next_action && <small id="action-error" role="alert">{state.fields.next_action}</small>}
    </div>
    <Submit pending={pending}>Save next action</Submit>
    {state.next ? <p className="notice error" role="alert">{state.error} <a className="text-link" href={state.next.href}>{state.next.label}</a></p>
      : <FormStatus state={state} />}
  </form>;
}
