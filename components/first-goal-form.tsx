"use client";

import { useActionState, useState } from "react";
import { createFirstGoal } from "@/app/dashboard/actions";
import { ProfileFields, type ProfileValues } from "./profile-form";
import { GoalFields } from "./goal-fields";
import { FormStatus, Submit } from "./ui/form-status";

export function FirstGoalForm({ profile, today }: { profile: ProfileValues | null; today: string }) {
  const [state, action, pending] = useActionState(createFirstGoal, {});
  const [timezone, setTimezone] = useState(profile?.timezone || "UTC");
  return <form action={action} className="stack">
    <ProfileFields profile={profile} state={state} onTimezoneChange={setTimezone} />
    <GoalFields state={state} timezone={timezone} today={today} />
    <Submit pending={pending}>Save first goal</Submit>
    <FormStatus state={state} />
  </form>;
}
