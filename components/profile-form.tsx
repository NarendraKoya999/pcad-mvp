"use client";

import { useActionState, useEffect, useState } from "react";
import { saveProfile, signOut } from "@/app/actions";
import { FormStatus, Submit } from "./ui/form-status";
import { Field } from "./ui/field";

export function ProfileForm({ profile }: { profile: { display_name: string; timezone: string } | null }) {
  const [state, action, pending] = useActionState(saveProfile, {});
  const [zone, setZone] = useState(profile?.timezone || "UTC");
  const [zones, setZones] = useState<string[]>([]);
  useEffect(() => {
    setZones(Intl.supportedValuesOf("timeZone"));
    if (!profile) setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  }, [profile]);
  return <form action={action} className="stack">
    <Field name="display_name" label="Display name" autoComplete="nickname" maxLength={120}
      defaultValue={profile?.display_name || ""} error={state.fields?.display_name} />
    <div className="field">
      <label htmlFor="timezone">Timezone</label>
      <small id="zone-hint">Used to group your activity by local date.</small>
      <select name="timezone" id="timezone" value={zone} onChange={event => setZone(event.target.value)}
        aria-invalid={!!state.fields?.timezone} aria-describedby="zone-hint zone-error">
        {Array.from(new Set(["UTC", zone, ...zones])).map(value => <option key={value}>{value}</option>)}
      </select>
      <small role="alert" id="zone-error">{state.fields?.timezone}</small>
    </div>
    <Submit pending={pending}>Save profile</Submit><FormStatus state={state} />
  </form>;
}

export function SignOut() {
  const [state, action, pending] = useActionState(signOut, {});
  return <form action={action}><button className="text-link" disabled={pending}>{pending ? "Signing out…" : "Sign out"}</button>
    <FormStatus state={state} /></form>;
}
