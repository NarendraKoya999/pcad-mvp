"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { evidenceTypes } from "@/lib/evidence";
import { invalid, type FormState } from "@/lib/forms";
import { learnerSession } from "@/lib/supabase/server";

const fields = z.object({
  title: z.string().trim().min(1, "Enter an output title.").max(160),
  description: z.string().trim().min(1, "Describe what you completed.").max(4000),
  completed_on: z.iso.date("Choose a valid completion date."),
  evidence_type: z.enum(evidenceTypes, "Choose an output type."),
  external_url: z.union([z.literal(""), z.url({ protocol: /^https?$/ }).regex(/^https?:\/\//i)]).pipe(z.string().max(2048))
    .transform(value => value || null),
  activity_id: z.union([z.literal(""), z.uuid("Choose an activity from this goal.")]).transform(value => value || null),
  confidence: z.union([z.literal(""), z.enum(["1", "2", "3", "4", "5"])]).transform(value => value ? Number(value) : null),
});

export type OutputTarget = { id: string; goalId: string; version: string | null };

export async function saveOutput(target: OutputTarget, _: FormState, form: FormData): Promise<FormState> {
  const deleting = form.get("intent") === "delete";
  if (deleting && (!target.version || form.get("confirm") !== "yes")) return { error: "Confirm deletion of this output." };
  const parsed = deleting ? { success: true as const, data: null } : fields.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { db, user } = await learnerSession("write");
  const table = db.from("practice_evidence");
  const path = "/goals/" + target.goalId + "/outputs";
  const values = parsed.data;
  const unavailable = "A selected activity is unavailable. Reopen this form to choose an activity from this goal.";
  if (target.version) {
    const mutation = values ? table.update(values) : table.delete();
    const { data, error } = await mutation.eq("id", target.id).eq("user_id", user.id)
      .eq("goal_id", target.goalId).eq("updated_at", target.version).select("id").maybeSingle();
    if (error) return { error: error.code === "23503" ? unavailable : "Could not change this output. Try again." };
    if (!data) return { error: "This output changed or was removed. Reopen the latest version.",
      next: { href: path, label: "View completed outputs" } };
  } else if (values) {
    const { error } = await table.insert({ ...values, id: target.id, goal_id: target.goalId });
    if (error?.code === "23505") {
      const existing = await table.select("id").eq("id", target.id).eq("user_id", user.id).eq("goal_id", target.goalId).maybeSingle();
      if (!existing.data) return { error: "The save could not be confirmed. Reopen the goal’s outputs." };
    } else if (error) return { error: error.code === "23503" ? unavailable : "Could not record this output. Try again." };
  }
  revalidatePath(path, "layout");
  revalidatePath("/dashboard");
  redirect(path);
}
