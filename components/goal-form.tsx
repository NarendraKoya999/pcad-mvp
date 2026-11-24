"use client";

import { useActionState, useState } from "react";
import { saveGoal, type GoalTarget } from "@/app/goals/actions";
import { goalStatuses } from "@/lib/goal-fields";
import type { Goal } from "@/lib/supabase/database";
import { GoalFields } from "./goal-fields";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

export function GoalForm({ goal, target, timezone, today }: {
  goal?: Goal; target: GoalTarget; timezone: string; today: string;
}) {
  const [state, action, pending] = useActionState(saveGoal.bind(null, target), {});
  const [status, setStatus] = useState(goal?.status ?? "active");
  const completing = goal && status === "completed" && goal.status !== status;
  const saveLabel = goal ? "Save changes" : "Create goal";
  return <form action={action} className="stack">
    <GoalFields state={state} goal={goal} timezone={timezone} today={today} />
    <Field name="description" label="Description (optional)" required={false}
      defaultValue={goal?.description ?? ""} maxLength={2000} error={state.fields?.description} />
    {goal && <div className="field">
      <label htmlFor="status">Status</label>
      <select name="status" id="status" value={status}
        onChange={e => setStatus(e.target.value as Goal["status"])}>
        {goalStatuses.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
      </select>
    </div>}
    <Submit pending={pending}>{completing ? "Confirm completion" : saveLabel}</Submit>
    {state.next ? <p role="alert" className="notice error">{state.error} <a className="text-link"
      href={state.next.href}>{state.next.label}</a></p> : <FormStatus state={state} />}
  </form>;
}
