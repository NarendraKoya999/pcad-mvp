"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { goalFields, validGoalDates, dateError } from "@/lib/goal-fields";
import { invalid, profileFields, type FormState } from "@/lib/forms";
import { sessionClient } from "@/lib/supabase/server";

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
