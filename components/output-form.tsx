"use client";

import { useActionState, useState } from "react";
import { saveOutput, type OutputTarget } from "@/app/goals/[id]/outputs/actions";
import { evidenceTypes } from "@/lib/evidence";
import type { Evidence } from "@/lib/supabase/database";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

export function OutputForm({ record, target, activities, date }: {
  record?: Evidence; target: OutputTarget; date: string; activities: { id: string; title: string; activity_date: string }[];
}) {
  const [state, action, pending] = useActionState(saveOutput.bind(null, target), {});
  const [type, setType] = useState<string>(record?.evidence_type ?? "");
  const [description, setDescription] = useState(record?.description ?? "");
  const [activity, setActivity] = useState(record?.activity_id ?? "");
  const [confidence, setConfidence] = useState(String(record?.confidence ?? ""));
  function fieldError(name: string) {
    return state.fields?.[name] && <small className="field-error" id={name + "-error"} role="alert">{state.fields[name]}</small>;
  }
  function accessibility(name: string) {
    return { "aria-invalid": !!state.fields?.[name], "aria-describedby": state.fields?.[name] ? name + "-error" : undefined };
  }
  return <>
    <form className="stack" action={action}>
      <Field name="title" label="Output title" defaultValue={record?.title} maxLength={160} error={state.fields?.title}/>
      <div className="field"><label htmlFor="evidence_type">Output type</label>
        <select required name="evidence_type" id="evidence_type" value={type} onChange={e => setType(e.target.value)} {...accessibility("evidence_type")}>
          <option value="" disabled>Choose a type</option>{evidenceTypes.map(t => <option key={t}>{t}</option>)}
        </select>{fieldError("evidence_type")}</div>
      <div className="field"><label htmlFor="description">What did you complete?</label>
        <textarea required id="description" name="description" rows={3} maxLength={4000} value={description}
          onChange={e => setDescription(e.target.value)} {...accessibility("description")} />{fieldError("description")}</div>
      <Field name="completed_on" type="date" label="Completion date" defaultValue={record?.completed_on ?? date} error={state.fields?.completed_on}/>
      <div className="field"><label htmlFor="activity_id">Related activity (optional)</label>
        <select id="activity_id" name="activity_id" value={activity} onChange={e => setActivity(e.target.value)} {...accessibility("activity_id")}>
          <option value="">No linked activity</option>{activities.map(a => <option key={a.id} value={a.id}>{a.title} · {a.activity_date}</option>)}
        </select>{fieldError("activity_id")}</div>
      <Field type="url" name="external_url" label="Link to your work (optional)" required={false} maxLength={2048}
        defaultValue={record?.external_url ?? ""} error={state.fields?.external_url} />
      <div className="field"><label htmlFor="confidence">Self-rated confidence (optional)</label>
        <select name="confidence" id="confidence" value={confidence} onChange={e => setConfidence(e.target.value)} {...accessibility("confidence")}>
          <option value="">Choose a rating</option>
          <option value="1">1 · Low confidence</option><option>2</option><option>3</option><option>4</option><option value="5">5 · High confidence</option>
        </select>{fieldError("confidence")}</div>
      <Submit pending={pending}>Save output</Submit>
    </form>
    <FormStatus state={state}/>
    {record && <details className="activity-delete"><summary>Delete output</summary>
      <form action={action} className="stack">
        <input type="hidden" name="intent" value="delete"/>
        <label><input type="checkbox" required name="confirm" value="yes"/> Permanently delete this output</label>
        <Submit pending={pending}>Confirm deletion</Submit>
      </form>
    </details>}
  </>;
}
