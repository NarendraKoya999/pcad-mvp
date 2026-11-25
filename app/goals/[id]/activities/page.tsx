import Link from "next/link";
import { redirect } from "next/navigation";
import { activityLabel } from "@/lib/activity";
import { readActivityGoal } from "./data";

export const metadata = { title: "Activity history" };
const pageSize = 20;

export default async function HistoryPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { db, user, goal } = await readActivityGoal(id);
  const path = "/goals/" + id + "/activities";
  const requested = Number((await searchParams).page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 && requested < 1000000 ? requested : 1;
  const start = (page - 1) * pageSize;
  const { data, error } = await db.from("activities").select("id, title, activity_type, activity_date, duration_minutes, notes, resource_id")
    .eq("user_id", user.id).eq("goal_id", id).order("activity_date", { ascending: false }).order("id", { ascending: false })
    .range(start, start + pageSize);
  if (error) throw new Error("Could not load activity history");
  if (page > 1 && !data.length) redirect(path);
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/dashboard" className="text-link">Learning dashboard</Link></nav>
    <h1>Activity history</h1>
    <p className="intro">{goal.title}</p>
    <Link href={path + "/new"} prefetch={false} className="text-link">Log an activity</Link>
    {!data.length && <p className="intro">Log your first activity for this goal to start its history.</p>}
    {data.slice(0, pageSize).map(a => <article className="goal-card" key={a.id}>
      <p className="goal-skill">{activityLabel(a.activity_type)}</p>
      <h2>{a.title}</h2>
      <p><time dateTime={a.activity_date}>{a.activity_date}</time>{a.duration_minutes && " · " + a.duration_minutes + " min"}</p>
      {a.notes && <p className="goal-description activity-notes">{a.notes}</p>}
      {a.resource_id && <p><Link className="text-link goal-action" href={"/resources/" + a.resource_id}>View saved resource</Link></p>}
      <div className="goal-links"><Link href={"/reflections/" + a.id} className="text-link goal-action"
        aria-label={"Reflect on " + a.title}>Reflect</Link>
      <Link className="text-link goal-action" href={path + "/" + a.id} aria-label={"Edit " + a.title}>Edit activity</Link></div>
    </article>)}
    {(page > 1 || data.length > pageSize) && <nav className="workspace-nav" aria-label="Activity pages">
      {page > 1 && <Link href={path + "?page=" + (page - 1)} className="text-link">Newer activities</Link>}
      {data.length > pageSize && <Link href={path + "?page=" + (page + 1)} className="text-link">Older activities</Link>}
    </nav>}
  </section>;
}
