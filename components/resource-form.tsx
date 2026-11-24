"use client";

import { useActionState, useState } from "react";
import { saveResource } from "@/app/resources/actions";
import type { Resource } from "@/lib/supabase/database";
import { resourceTypes, type Choice } from "@/lib/resource";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

export function ResourceForm({ resource, id, goals }: {
  resource?: Resource; id: string; goals: (Choice & { assigned: boolean })[];
}) {
  const [state, action, pending] = useActionState(saveResource.bind(null, id, resource?.updated_at ?? null), {});
  const [type, setType] = useState<string>(resource?.resource_type ?? "");
  const [notes, setNotes] = useState(resource?.notes ?? "");
  const [selected, setSelected] = useState(goals.filter(g => g.assigned).map(g => g.id));
  return <>
    <form className="stack" action={action}>
      <Field name="title" label="Resource title" maxLength={160} defaultValue={resource?.title} error={state.fields?.title} />
      <div className="field">
        <label htmlFor="resource_type">Source type</label>
        <select required id="resource_type" name="resource_type" value={type} onChange={e => setType(e.target.value)}
          aria-invalid={!!state.fields?.resource_type} aria-describedby={state.fields?.resource_type ? "source-error" : undefined}>
          <option value="" disabled>Choose a source type</option>
          {resourceTypes.map(t => <option key={t}>{t}</option>)}
        </select>
        {state.fields?.resource_type && <small role="alert" id="source-error">{state.fields.resource_type}</small>}
      </div>
      <Field name="url" type="url" label="Web address (optional)" required={false} maxLength={2048}
        defaultValue={resource?.url ?? ""} error={state.fields?.url} />
      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea name="notes" id="notes" rows={3} value={notes} maxLength={4000} onChange={e => setNotes(e.target.value)}
          aria-invalid={!!state.fields?.notes} aria-describedby={state.fields?.notes ? "notes-error" : undefined}/>
        {state.fields?.notes && <small role="alert" id="notes-error">{state.fields.notes}</small>}
      </div>
      {!!goals.length && <fieldset className="goal-options">
        <legend>Assign to goals (optional)</legend>
        {goals.map(g => <label key={g.id}><input type="checkbox" name="goals" value={g.id} checked={selected.includes(g.id)}
          onChange={e => setSelected(e.target.checked ? [...selected, g.id] : selected.filter(id => id !== g.id))} /> {g.title}</label>)}
        {state.fields?.goals && <small role="alert">{state.fields.goals}</small>}
      </fieldset>}
      <Submit pending={pending}>Save resource</Submit>
    </form>
    <FormStatus state={state} />
    {resource && <details className="activity-delete">
      <summary>Remove resource</summary>
      <form className="stack" action={action}>
        <input type="hidden" name="intent" value="remove" />
        <p>Your logged activities will stay in their goal histories.</p>
        <label><input type="checkbox" required name="confirm" value="yes" /> Remove this saved resource</label>
        <Submit pending={pending}>Confirm removal</Submit>
      </form>
    </details>}
  </>;
}
