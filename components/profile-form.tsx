"use client";

import { useActionState, useEffect, useState } from "react";
import type { FormState } from "@/lib/forms";
import { saveProfile, signOut } from "@/app/actions";
import { FormStatus, Submit } from "./ui/form-status";
import { Field } from "./ui/field";

export type ProfileValues = { display_name: string; timezone: string };

export function ProfileFields({ profile, state, onTimezoneChange }: {
  profile: ProfileValues | null; state: FormState; onTimezoneChange?: (zone: string) => void;
}) {
  const [zone, setZone] = useState(profile?.timezone || "UTC");
  const [zones, setZones] = useState<string[]>([]);
  useEffect(() => {
    setZones(Intl.supportedValuesOf("timeZone"));
    const initial = profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    setZone(initial);
    onTimezoneChange?.(initial);
  }, [profile?.timezone, onTimezoneChange]);
  return <>
    <Field name="display_name" label="Display name" autoComplete="nickname" maxLength={120}
      defaultValue={profile?.display_name || ""} error={state.fields?.display_name} />
    <div className="field">
      <label htmlFor="timezone">Timezone</label>
      <small id="zone-hint">Used to group your activity by local date.</small>
      <select name="timezone" id="timezone" value={zone} onChange={event => {
        setZone(event.target.value);
        onTimezoneChange?.(event.target.value);
      }}
        aria-invalid={!!state.fields?.timezone} aria-describedby="zone-hint zone-error">
        {Array.from(new Set(["UTC", zone, ...zones])).map(value => <option key={value}>{value}</option>)}
      </select>
      <small role="alert" id="zone-error">{state.fields?.timezone}</small>
    </div>
  </>;
}

export function ProfileForm({ profile }: { profile: ProfileValues | null }) {
  const [state, action, pending] = useActionState(saveProfile, {});
  return <form action={action} className="stack">
    <ProfileFields profile={profile} state={state} />
    <Submit pending={pending}>Save profile</Submit><FormStatus state={state} />
  </form>;
}

export function SignOut() {
  const [state, action, pending] = useActionState(signOut, {});
  return <form action={action}><button className="text-link" disabled={pending}>{pending ? "Signing out…" : "Sign out"}</button>
    <FormStatus state={state} /></form>;
}
