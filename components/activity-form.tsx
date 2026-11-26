"use client";

import { useActionState, useState } from "react";
import type { Choice } from "@/lib/resource";
import { activityTypes } from "@/lib/activity";
import { changeActivity, type ActivityTarget } from "@/app/goals/[id]/activities/actions";
import type { Activity } from "@/lib/supabase/database";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

export function ActivityForm({ activity, target, date, resources }: {
  activity?: Activity; target: ActivityTarget; date: string; resources: Choice[];
}) {
  const [state, action, pending] = useActionState(changeActivity.bind(null, target), {});
  const [type, setType] = useState<string>(activity?.activity_type ?? "");
  const [resource, setResource] = useState(activity?.resource_id ?? "");
  const [notes, setNotes] = useState(activity?.notes ?? "");
  return <>
    <form action={action} className="stack">
      <Field name="title" label="Activity title" defaultValue={activity?.title} maxLength={160} error={state.fields?.title} />
      <div className="field">
        <label htmlFor="activity_type">Activity type</label>
        <select id="activity_type" name="activity_type" required value={type} onChange={e => setType(e.target.value)}
          aria-invalid={!!state.fields?.activity_type} aria-describedby={state.fields?.activity_type ? "type-error" : undefined}>
          <option value="" disabled>Choose a type</option>
          {activityTypes.map(t => <option key={t}>{t}</option>)}
        </select>
        {state.fields?.activity_type && <small role="alert" id="type-error">{state.fields.activity_type}</small>}
      </div>
      <Field name="activity_date" label="Activity date" type="date" defaultValue={activity?.activity_date ?? date}
        error={state.fields?.activity_date} />
      <div className="field"><label htmlFor="resource_id">Saved resource (optional)</label>
        <select name="resource_id" id="resource_id" value={resource} onChange={e => setResource(e.target.value)}
          aria-invalid={!!state.fields?.resource_id} aria-describedby={state.fields?.resource_id ? "resource-error" : undefined}>
          <option value="">No resource</option>{resources.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        {state.fields?.resource_id && <small id="resource-error" role="alert">{state.fields.resource_id}</small>}
      </div>
      <Field name="duration_minutes" label="Minutes (optional)" type="number" min={1} step={1} max={2147483647}
        required={false} defaultValue={activity?.duration_minutes ?? ""} error={state.fields?.duration_minutes} />
      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" name="notes" rows={3} maxLength={4000} value={notes} onChange={e => setNotes(e.target.value)}
          aria-invalid={!!state.fields?.notes} aria-describedby={state.fields?.notes ? "notes-error" : undefined} />
        {state.fields?.notes && <small role="alert" id="notes-error">{state.fields.notes}</small>}
      </div>
      <Submit pending={pending}>{activity ? "Save changes" : "Save activity"}</Submit>
    </form>
    <FormStatus state={state} />
    {activity && <details className="activity-delete">
      <summary>Delete activity</summary>
      <form action={action} className="stack">
        <input type="hidden" name="intent" value="delete" />
        <p id="delete-effect">Deleting this activity also removes its saved reflection. Completed outputs stay with their goal.</p>
        <label><input type="checkbox" aria-describedby="delete-effect" required name="confirm" value="yes" /> Permanently delete this activity</label>
        <Submit pending={pending}>Confirm deletion</Submit>
      </form>
    </details>}
  </>;
}
