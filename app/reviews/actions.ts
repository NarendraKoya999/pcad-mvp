"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { invalid, type FormState } from "@/lib/forms";
import { reviewFields } from "@/lib/weekly-review";
import type { WeeklySummary } from "@/lib/supabase/database";
import { learnerSession } from "@/lib/supabase/server";

export async function saveWeeklyReview(summary: WeeklySummary, timezone: string, version: string | null,
  planVersion: string | null, _: FormState, form: FormData): Promise<FormState> {
  const parsed = reviewFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { db } = await learnerSession("write");
  const path = "/reviews/" + summary.week_start;
  const result = await db.rpc("save_weekly_review", {
    p_week: summary.week_start, p_timezone: timezone, p_summary: summary, p_answers: parsed.data,
    p_version: version, p_plan_version: form.get("copy_plan") === "on" ? planVersion : null,
  });
  if (result.error?.code === "P0002") return { error: "Your dashboard plan or current week changed. Clear the dashboard checkbox to save just this review." };
  if (result.error?.code === "P0001") return { error: "Your weekly totals or timezone changed. Refresh the figures, then check them before saving." };
  if (result.error?.code === "23505" || (!result.error && !result.data)) {
    return { error: "This review was saved in another tab.", next: { href: path, label: "Open saved review" } };
  }
  if (result.error) return { error: "Your review could not be saved. Your entries are here for another try." };
  revalidatePath("/dashboard");
  revalidatePath("/reviews");
  revalidatePath(path);
  redirect(path);
}
