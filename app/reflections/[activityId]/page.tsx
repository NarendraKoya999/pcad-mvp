import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ReflectionForm } from "@/components/reflection-form";
import { questionnaireVersion } from "@/lib/reflection";
import { learnerSession } from "@/lib/supabase/server";

export const metadata = { title: "Activity reflection" };

export default async function ReflectionPage({ params }: { params: Promise<{ activityId: string }> }) {
  const { activityId } = await params;
  const { db, user } = await learnerSession("read");
  if (!z.uuid().safeParse(activityId).success) notFound();
  const [activity, result] = await Promise.all([
    db.from("activities").select("title, goal_id, activity_date").eq("user_id", user.id).eq("id", activityId).maybeSingle(),
    db.from("reflections").select("*").eq("user_id", user.id).eq("activity_id", activityId).maybeSingle(),
  ]);
  if (activity.error || result.error) throw new Error("Could not load reflection");
  if (!activity.data) notFound();
  const reflection = result.data ?? undefined;
  if (reflection && reflection.questionnaire_version !== questionnaireVersion) throw new Error("Unknown questionnaire version");
  return <section className="profile-panel">
    <nav className="workspace-nav">
      <Link href={"/goals/" + activity.data.goal_id + "/activities"} className="text-link">Activity history</Link>
      <Link href="/reflections" className="text-link">My reflections</Link>
    </nav>
    <h1>{reflection ? "Edit reflection" : "Reflect on an activity"}</h1>
    <p className="intro">{activity.data.title} · <time dateTime={activity.data.activity_date}>{activity.data.activity_date}</time></p>
    <ReflectionForm key={reflection?.updated_at ?? activityId} reflection={reflection}
      target={reflection ? { activityId, version: reflection.updated_at } : { activityId, token: randomUUID() }} />
  </section>;
}
