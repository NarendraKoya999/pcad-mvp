"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { activityTypes } from "@/lib/activity";
import { invalid, type FormState } from "@/lib/forms";
import { sessionClient } from "@/lib/supabase/server";

type Existing = { id: string; version: string };
export type ActivityTarget = { goalId: string } & ({ token: string } | Existing);
const durationMessage = "Enter a positive whole number of minutes.";
const fields = z.object({
  title: z.string().trim().min(1, "Enter an activity title.").max(160),
  activity_type: z.enum(activityTypes, "Choose an activity type."),
  resource_id: z.union([z.literal(""), z.uuid("Choose an available resource.")]).optional()
    .transform(value => value || null),
  activity_date: z.iso.date("Choose a valid date."),
  duration_minutes: z.union([z.literal("").transform(() => null),
    z.string().regex(/^\d+$/, durationMessage).transform(Number).pipe(z.int().positive(durationMessage).max(2147483647))]),
  notes: z.string().trim().max(4000).transform(value => value || null),
});

export async function changeActivity(target: ActivityTarget, _: FormState, form: FormData): Promise<FormState> {
  const deleting = form.get("intent") === "delete";
  if (deleting && (!("id" in target) || form.get("confirm") !== "yes")) {
    return { error: "Confirm that you want to delete this activity." };
  }
  const parsed = deleting ? { success: true as const, data: null } : fields.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const db = await sessionClient("write");
  const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) return { error: "Account service unavailable. Try again." };
  if (!user) redirect("/sign-in");
  const path = "/goals/" + target.goalId + "/activities";
  const table = db.from("activities");
  const values = parsed.data;
  if ("id" in target) {
    const mutation = values ? table.update(values) : table.delete();
    const { data, error } = await mutation.eq("user_id", user.id).eq("goal_id", target.goalId)
      .eq("id", target.id).eq("updated_at", target.version).select("id").maybeSingle();
    if (error) return { error: "The activity could not be changed. Try again." };
    if (!data) return { error: "This activity changed or was removed. Open its history for the latest version.",
      next: { href: path, label: "View activity history" } };
    revalidatePath(path + "/" + target.id);
  } else if (values) {
    const { error } = await table.insert({ ...values, goal_id: target.goalId, creation_token: target.token });
    if (error) {
      if (error.code !== "23505") return { error: "The activity could not be saved. Try again." };
      const retry = await table.select("id").eq("user_id", user.id).eq("goal_id", target.goalId)
        .eq("creation_token", target.token).maybeSingle();
      if (!retry.data) return { error: "Your activity could not be confirmed. Try again." };
    }
    revalidatePath(path + "/new");
  }
  if (deleting && "id" in target) {
    revalidatePath("/goals/" + target.goalId + "/outputs", "layout");
    revalidatePath("/reflections");
    revalidatePath("/reflections/" + target.id);
  }
  revalidatePath(path);
  revalidatePath("/resources");
  revalidatePath("/dashboard");
  redirect(path);
}
