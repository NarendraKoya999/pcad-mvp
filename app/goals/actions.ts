"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { invalid, type FormState } from "@/lib/forms";
import { dateError, goalFields, goalStatuses, validGoalDates } from "@/lib/goal-fields";
import { sessionClient } from "@/lib/supabase/server";

export type GoalTarget = { kind: "edit"; id: string; updatedAt: string } | { kind: "new"; token: string };

const details = goalFields.extend({
  description: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
  status: z.enum(goalStatuses),
}).refine(validGoalDates, dateError);

export async function saveGoal(target: GoalTarget, _: FormState, form: FormData): Promise<FormState> {
  const parsed = details.safeParse({
    ...Object.fromEntries(form), status: target.kind === "new" ? "active" : form.get("status"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = await sessionClient("write");
  const { data, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) {
    return { error: "The account service is unavailable. Try again." };
  }
  if (!data.user) redirect("/sign-in");
  const { status, description, target_date, ...required } = parsed.data;
  const fields = { ...required, description: description || null, target_date: target_date || null };
  if (target.kind === "new") {
    const { error } = await db.from("goals").insert({ ...fields, creation_token: target.token });
    if (error) {
      if (error.code !== "23505") return { error: "Your goal could not be created. Try saving again." };
      // A response may have been lost after the original insert committed.
      const retry = await db.from("goals").select("id").eq("user_id", data.user.id)
        .eq("creation_token", target.token).maybeSingle();
      if (!retry.data) return { error: "Your goal could not be confirmed. Try again." };
    }
    revalidatePath("/goals/new");
  } else {
    const result = await db.from("goals").update({ ...fields, status })
      .eq("id", target.id).eq("user_id", data.user.id).eq("updated_at", target.updatedAt)
      .select("id").maybeSingle();
    if (result.error) return { error: "Your changes could not be saved. Try again." };
    if (!result.data) return { error: "This goal has changed. Reload the latest version before editing again.",
      next: { href: "/goals/" + target.id, label: "Reload latest version" } };
    revalidatePath("/goals/" + target.id);
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
