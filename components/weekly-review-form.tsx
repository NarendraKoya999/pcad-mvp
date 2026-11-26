"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { saveWeeklyReview } from "@/app/reviews/actions";
import { reviewPrompts, type ReviewAnswers } from "@/lib/weekly-review";
import type { WeeklySummary } from "@/lib/supabase/database";
import { FormStatus, Submit } from "./ui/form-status";

export function WeeklyReviewForm({ summary, timezone, version, planVersion, initial }: {
  summary: WeeklySummary; timezone: string; version: string | null; planVersion: string | null; initial?: ReviewAnswers;
}) {
  const [answers, setAnswers] = useState<ReviewAnswers>(initial ?? {
    learned: "", applied: "", interruptions: "", worked: "", improvement: "", next_action: "",
  });
  const [state, action, pending] = useActionState(saveWeeklyReview.bind(null, summary, timezone, version, planVersion), {});
  const [copyPlan, setCopyPlan] = useState(false);
  const router = useRouter();
  function field(name: keyof ReviewAnswers, label: string) {
    const error = state.fields?.[name];
    return <div className="field" key={name}>
      <label htmlFor={name}>{label}</label>
      <textarea id={name} name={name} rows={2} required={name === "next_action"}
        maxLength={name === "next_action" ? 500 : 2000} value={answers[name]}
        onChange={e => setAnswers({ ...answers, [name]: e.target.value })}
        aria-invalid={!!error} aria-describedby={error ? name + "-error" : undefined} />
      {error && <small role="alert" id={name + "-error"}>{error}</small>}
    </div>;
  }
  return <form action={action} className="stack">
    <h2>Personal reflection</h2>
    <p>Answer the questions you want to reflect on.</p>
    {reviewPrompts.map(([name, label]) => field(name, label))}
    <h2>Next action</h2>
    {field("next_action", "What is one specific action I will try next week?")}
    {planVersion ? <label className="review-plan"><input type="checkbox" name="copy_plan" checked={copyPlan}
      onChange={e => setCopyPlan(e.target.checked)} /> Also use this action as my current dashboard plan</label>
      : <p>This action stays with this review.</p>}
    <Submit pending={pending}>Save weekly review</Submit>
    <FormStatus state={state} />
    {state.error && !state.next && !version && <button type="button" className="text-link"
      onClick={() => router.refresh()}>Refresh weekly figures</button>}
  </form>;
}
