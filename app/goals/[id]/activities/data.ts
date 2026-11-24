import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";

export async function readActivityGoal(id: string) {
  const db = await sessionClient("read");
  const { data: { user }, error } = await db.auth.getUser();
  if (error && (!error.status || error.status >= 500)) throw new Error("Account service unavailable");
  if (!user) redirect("/sign-in");
  if (!z.uuid().safeParse(id).success) notFound();
  const goal = await db.from("goals").select("id, title").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (goal.error) throw new Error("Could not load goal");
  if (!goal.data) notFound();
  return { db, user, goal: goal.data };
}
