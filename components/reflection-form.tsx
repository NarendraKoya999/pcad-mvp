"use client";

import { useActionState, useState } from "react";
import { saveReflection, type ReflectionTarget } from "@/app/reflections/actions";
import { choices, followUps, prompts } from "@/lib/reflection";
import type { Reflection } from "@/lib/supabase/database";
import { FormStatus, Submit } from "./ui/form-status";

type SelectName = keyof typeof choices;
type TextName = Exclude<keyof typeof prompts, SelectName>;

function WrittenAnswer({ name, initial, error }: { name: TextName; initial?: string | null; error?: string }) {
  const [value, setValue] = useState(initial ?? "");
  const required = name === "understanding";
  return <div className="field">
    <label htmlFor={name}>{prompts[name]}{!required && " (optional)"}</label>
    <textarea name={name} id={name} required={required} rows={3} maxLength={4000} value={value}
      onChange={e => setValue(e.target.value)} aria-invalid={!!error} aria-describedby={error ? name + "-error" : undefined} />
    {error && <small id={name + "-error"} role="alert" className="field-error">{error}</small>}
  </div>;
}

export function ReflectionForm({ reflection, target }: { reflection?: Reflection; target: ReflectionTarget }) {
  const [state, action, pending] = useActionState(saveReflection.bind(null, target), {});
  const [selected, setSelected] = useState<Record<SelectName, string>>({
    intention: reflection?.intention ?? "", difficulty: reflection?.difficulty ?? "", practical_action: reflection?.practical_action ?? "",
  });
  const visible = followUps(selected.difficulty, selected.practical_action);
  function select(name: SelectName) {
    const error = state.fields?.[name];
    return <div className="field">
      <label htmlFor={name}>{prompts[name]}</label>
      <select id={name} name={name} required value={selected[name]} onChange={e => setSelected({ ...selected, [name]: e.target.value })}
        aria-invalid={!!error} aria-describedby={error ? name + "-error" : undefined}>
        <option value="" disabled>Choose an answer</option>
        {Object.entries(choices[name]).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
      </select>
      {error && <small id={name + "-error"} role="alert" className="field-error">{error}</small>}
    </div>;
  }
  function written(name: TextName) {
    return <WrittenAnswer key={name} name={name} initial={reflection?.[name]} error={state.fields?.[name]} />;
  }
  return <form action={action} className="stack">
    {select("intention")}
    {written("understanding")}
    {select("difficulty")}
    {visible.information_sought && written("information_sought")}
    {visible.next_action && written("next_action")}
    {select("practical_action")}
    {visible.practice_context && written("practice_context")}
    {written("improvement")}
    <Submit pending={pending}>Save reflection</Submit>
    {state.next ? <p className="notice error" role="alert">{state.error} <a className="text-link" href={state.next.href}>{state.next.label}</a></p>
      : <FormStatus state={state} />}
  </form>;
}
