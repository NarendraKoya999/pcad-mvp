"use client";

import { useActionState, useState } from "react";
import { createFirstGoal } from "@/app/dashboard/actions";
import { ProfileFields, type ProfileValues } from "./profile-form";
import { Field } from "./ui/field";
import { FormStatus, Submit } from "./ui/form-status";

export function FirstGoalForm({ profile, today }: { profile: ProfileValues | null; today: string }) {
  const [state, action, pending] = useActionState(createFirstGoal, {});
  const [timezone, setTimezone] = useState(profile?.timezone || "UTC");
  const [start, setStart] = useState<string | null>(null);
  // Use a stable server instant during hydration and the learner's local calendar.
  const localDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(today));

  return <form action={action} className="stack">
    <ProfileFields profile={profile} state={state} onTimezoneChange={setTimezone} />
    <Field name="title" label="Learning goal" maxLength={160} placeholder="Learn SQL"
      error={state.fields?.title} />
    <Field name="skill_category" label="Skill" maxLength={100} placeholder="Database querying"
      error={state.fields?.skill_category} />
    <Field name="target_outcome" label="What do you want to be able to do?" maxLength={500}
      placeholder="Write a query that joins two tables" error={state.fields?.target_outcome} />
    <div className="field">
      <label htmlFor="start_date">Start date</label>
      <input id="start_date" type="date" name="start_date" required value={start ?? localDate}
        onChange={event => setStart(event.target.value)} aria-invalid={!!state.fields?.start_date}
        aria-describedby={state.fields?.start_date ? "start-error" : undefined} />
      {state.fields?.start_date && <small id="start-error" role="alert" className="field-error">{state.fields.start_date}</small>}
    </div>
    <Field name="target_date" type="date" label="Target date (optional)" required={false}
      min={start ?? localDate} error={state.fields?.target_date} />
    <Submit pending={pending}>Save first goal</Submit>
    <FormStatus state={state} />
  </form>;
}
