import "server-only";
import { sessionClient } from "./supabase/server";
import type { Choice } from "./resource";

type Client = Awaited<ReturnType<typeof sessionClient>>;

// Page the picker data so libraries above the API row limit still work.
async function allChoices<T extends Choice>(read: (start: number, end: number) =>
  PromiseLike<{ data: T[] | null; error: unknown }>) {
  const choices: T[] = [];
  const size = 200;
  for (let start = 0; ; start += size) {
    const { data, error } = await read(start, start + size - 1);
    if (error || !data) throw new Error("Could not load choices");
    choices.push(...data);
    if (data.length < size) return choices;
  }
}

export function goalChoices(db: Client, resource?: string) {
  return allChoices((start, end) => db.rpc("resource_goal_choices", resource ? { p_resource: resource } : {})
    .order("title").order("id").range(start, end));
}

export function resourceChoices(db: Client, userId: string) {
  return allChoices((start, end) => db.from("resources").select("id, title").eq("user_id", userId)
    .order("title").order("id").range(start, end));
}

export function goalActivityChoices(db: Client, userId: string, goalId: string) {
  return allChoices((start, end) => db.from("activities").select("id, title, activity_date")
    .eq("user_id", userId).eq("goal_id", goalId).order("activity_date", { ascending: false })
    .order("id").range(start, end));
}
