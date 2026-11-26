import { z } from "zod";

export const reviewPrompts = [
  ["learned", "What did I learn this week?"],
  ["applied", "What did I apply practically?"],
  ["interruptions", "What repeatedly interrupted my progress?"],
  ["worked", "What worked well?"],
  ["improvement", "What is one improvement I want to test next week?"],
] as const;

const answer = z.string().trim().max(2000, "Use 2,000 characters or fewer.");
export const reviewFields = z.object({
  learned: answer, applied: answer, interruptions: answer, worked: answer, improvement: answer,
  next_action: z.string().trim().min(1, "Choose one specific next action.").max(500, "Use 500 characters or fewer."),
});
export type ReviewAnswers = z.infer<typeof reviewFields>;

export function reviewMonday(day: string) {
  if (!z.iso.date().safeParse(day).success || day < "0001-01-01") return null;
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}
