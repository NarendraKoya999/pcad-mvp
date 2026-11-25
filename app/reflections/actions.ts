"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { choices, followUps } from "@/lib/reflection";
import { invalid, type FormState } from "@/lib/forms";
import { learnerSession } from "@/lib/supabase/server";

const choiceKeys = <T extends Record<string, string>>(options: T) =>
  z.enum(Object.keys(options) as (keyof T & string)[], "Choose an answer.");
const optionalText = z.string().trim().max(4000, "Use 4,000 characters or fewer.").transform(value => value || null);
const answers = z.object({
  intention: choiceKeys(choices.intention),
  understanding: z.string().trim().min(1, "Write what you understood or accomplished.").max(4000),
  difficulty: choiceKeys(choices.difficulty),
  practical_action: choiceKeys(choices.practical_action),
  improvement: optionalText, information_sought: optionalText, next_action: optionalText, practice_context: optionalText,
});

export type ReflectionTarget = { activityId: string } & ({ token: string } | { version: string });

export async function saveReflection(target: ReflectionTarget, _: FormState, form: FormData): Promise<FormState> {
  const active = followUps(String(form.get("difficulty")), String(form.get("practical_action")));
  const parsed = answers.safeParse({
    ...Object.fromEntries(form),
    improvement: form.get("improvement") ?? "",
    information_sought: active.information_sought ? form.get("information_sought") ?? "" : "",
    next_action: active.next_action ? form.get("next_action") ?? "" : "",
    practice_context: active.practice_context ? form.get("practice_context") ?? "" : "",
  });
  if (!parsed.success) return invalid(parsed.error);
  const { db, user } = await learnerSession("write");
  const table = db.from("reflections");
  const path = "/reflections/" + target.activityId;
  const conflict = { error: "This reflection changed in another tab. Reopen it to review the saved answers.",
    next: { href: path, label: "Reopen reflection" } };
  if ("version" in target) {
    const { error, data } = await table.update(parsed.data).eq("activity_id", target.activityId)
      .eq("user_id", user.id).eq("updated_at", target.version).select("activity_id").maybeSingle();
    if (error) return { error: "Could not save your changes. Try again." };
    if (!data) return conflict;
  } else {
    const { error } = await table.insert({ ...parsed.data, activity_id: target.activityId, submission_token: target.token });
    if (error?.code === "23505") {
      const existing = await table.select("submission_token").eq("activity_id", target.activityId).eq("user_id", user.id).maybeSingle();
      if (existing.data?.submission_token !== target.token) return conflict;
    } else if (error) {
      return { error: error.code === "23503" ? "This activity is unavailable. Reopen its goal history." : "Could not save your reflection. Try again." };
    }
  }
  revalidatePath(path);
  revalidatePath("/reflections");
  redirect("/reflections");
}
