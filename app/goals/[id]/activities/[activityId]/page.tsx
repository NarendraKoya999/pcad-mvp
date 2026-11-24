import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { z } from "zod";
import { resourceChoices } from "@/lib/resource-data";
import { ActivityForm } from "@/components/activity-form";
import { readActivityGoal } from "../data";

export const metadata = { title: "Learning activity" };

export default async function ActivityPage({ params }: { params: Promise<{ id: string; activityId: string }> }) {
  const { id, activityId } = await params;
  const { db, user, goal } = await readActivityGoal(id);
  const creating = activityId === "new";
  if (!creating && !z.uuid().safeParse(activityId).success) notFound();
  const [resources, activity, profile] = await Promise.all([
    resourceChoices(db, user.id),
    creating ? null : db.from("activities").select("*").eq("user_id", user.id).eq("goal_id", id).eq("id", activityId).maybeSingle(),
    creating ? db.from("profiles").select("timezone").eq("id", user.id).maybeSingle() : null,
  ]);
  if (activity?.error || profile?.error) throw new Error("Could not load learning activity");
  if (!creating && !activity?.data) notFound();
  const record = activity?.data ?? undefined;
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: profile?.data?.timezone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href={"/goals/" + id + "/activities"} className="text-link">Activity history</Link></nav>
    <h1>{creating ? "Log an activity" : "Edit activity"}</h1>
    <p className="intro">{goal.title}</p>
    <ActivityForm key={record?.updated_at ?? "new"} activity={record} date={date} resources={resources}
      target={record ? { goalId: id, id: record.id, version: record.updated_at } : { goalId: id, token: randomUUID() }} />
  </section>;
}
