import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { z } from "zod";
import { OutputForm } from "@/components/output-form";
import { goalActivityChoices } from "@/lib/resource-data";
import { readActivityGoal } from "../../activities/data";

export const metadata = { title: "Practice output" };

export default async function OutputPage({ params }: { params: Promise<{ id: string; outputId: string }> }) {
  const { id, outputId } = await params;
  const { db, user, goal } = await readActivityGoal(id);
  const creating = outputId === "new";
  if (!creating && !z.uuid().safeParse(outputId).success) notFound();
  const [activities, output, profile] = await Promise.all([
    goalActivityChoices(db, user.id, id),
    creating ? null : db.from("practice_evidence").select("*").eq("user_id", user.id).eq("goal_id", id).eq("id", outputId).maybeSingle(),
    creating ? db.from("profiles").select("timezone").eq("id", user.id).maybeSingle() : null,
  ]);
  if (output?.error || profile?.error) throw new Error("Could not load completed output");
  if (!creating && !output?.data) notFound();
  const record = output?.data ?? undefined;
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: profile?.data?.timezone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href={"/goals/" + id + "/outputs"} className="text-link">Completed outputs</Link></nav>
    <h1>{creating ? "Record an output" : "Edit output"}</h1>
    <p className="intro">{goal.title}</p>
    <OutputForm key={record?.updated_at ?? "new"} record={record} date={date} activities={activities}
      target={{ id: record?.id ?? randomUUID(), goalId: id, version: record?.updated_at ?? null }}/>
  </section>;
}
