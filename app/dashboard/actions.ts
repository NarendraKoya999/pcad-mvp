"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { goalFields, validGoalDates, dateError } from "@/lib/goal-fields";
import { invalid, profileFields, type FormState } from "@/lib/forms";
import { learnerSession, sessionClient } from "@/lib/supabase/server";

const onboarding = profileFields.extend(goalFields.shape).refine(validGoalDates, dateError);

export async function createFirstGoal(_: FormState, form: FormData): Promise<FormState> {
  const result = onboarding.safeParse(Object.fromEntries(form));
  if (!result.success) return invalid(result.error);
  const db = await sessionClient("write");
  const { data, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) {
    return { error: "The account service is unavailable. Try saving again." };
  }
  if (!data.user) redirect("/sign-in");
  const v = result.data;
  const { error } = await db.rpc("create_first_goal", {
    p_display_name: v.display_name, p_timezone: v.timezone, p_title: v.title,
    p_skill_category: v.skill_category, p_target_outcome: v.target_outcome,
    p_start_date: v.start_date, p_target_date: v.target_date || undefined,
  });
  if (error?.code === "23514" && error.message.includes("Unknown timezone")) {
    return { fields: { timezone: "Choose a valid timezone." } };
  }
  if (error) return { error: "Your goal could not be saved. Your entries are here for another try." };
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { message: "First goal saved." };
}

export async function saveNextAction(version: string, _: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ next_action: z.string().trim().max(500, "Use 500 characters or fewer.") })
    .safeParse({ next_action: form.get("next_action") });
  if (!parsed.success) return invalid(parsed.error);
  const { db, user } = await learnerSession("write");
  const result = await db.from("profiles").update(parsed.data).eq("id", user.id)
    .eq("updated_at", version).select("id").maybeSingle();
  if (result.error) return { error: "Could not save your next action. Try again." };
  if (!result.data) return { error: "Your plan or profile changed. Reload the dashboard before saving again.",
    next: { href: "/dashboard", label: "Reload dashboard" } };
  revalidatePath("/dashboard");
  return { message: parsed.data.next_action ? "Next action saved." : "Next action cleared." };
}
