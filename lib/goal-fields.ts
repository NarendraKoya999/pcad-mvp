import { z } from "zod";

export const goalFields = z.object({
  title: z.string().trim().min(1, "Enter a goal title.").max(160),
  skill_category: z.string().trim().min(1, "Enter the skill you want to practice.").max(100),
  target_outcome: z.string().trim().min(1, "Describe what you want to be able to do.").max(500),
  start_date: z.iso.date("Choose a valid start date."),
  target_date: z.union([z.literal(""), z.iso.date("Choose a valid target date.")]),
});

export const validGoalDates = (v: { start_date: string; target_date: string }) =>
  !v.target_date || v.target_date >= v.start_date;
export const dateError = {
  path: ["target_date"], message: "Choose a target date on or after the start date.",
};
export const goalStatuses = ["active", "paused", "completed", "archived"] as const;
