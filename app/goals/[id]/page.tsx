import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { GoalForm } from "@/components/goal-form";

export const metadata = { title: "Learning goal" };

export default async function GoalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await sessionClient("read");
  const { data: { user }, error } = await db.auth.getUser();
  if (error && (!error.status || error.status >= 500)) throw new Error("Account service unavailable");
  if (!user) redirect("/sign-in");
  const creating = id === "new";
  if (!creating && !z.uuid().safeParse(id).success) notFound();
  const ownedGoals = db.from("goals").select("*").eq("user_id", user.id);
  const [result, profile] = await Promise.all([
    (creating ? ownedGoals.eq("is_first_goal", true) : ownedGoals.eq("id", id)).maybeSingle(),
    db.from("profiles").select("timezone").eq("id", user.id).maybeSingle(),
  ]);
  if (result.error || profile.error) throw new Error("Could not load goal");
  if (!result.data) {
    if (creating) redirect("/dashboard");
    notFound();
  }
  const goal = creating ? undefined : result.data;
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/dashboard" className="text-link">Learning dashboard</Link></nav>
    <h1>{creating ? "New learning goal" : "Edit learning goal"}</h1>
    <GoalForm key={goal?.updated_at ?? "new"} goal={goal}
      target={goal ? { kind: "edit", id: goal.id, updatedAt: goal.updated_at } : { kind: "new", token: randomUUID() }}
      timezone={profile.data?.timezone ?? "UTC"} today={new Date().toISOString()} />
  </section>;
}
