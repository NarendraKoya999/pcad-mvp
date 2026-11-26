import Link from "next/link";
import { redirect } from "next/navigation";
import { readActivityGoal } from "../activities/data";

export const metadata = { title: "Completed outputs" };
const pageSize = 20;

export default async function OutputsPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { db, user, goal } = await readActivityGoal(id);
  const path = "/goals/" + id + "/outputs";
  const requested = Number((await searchParams).page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 && requested < 1000000 ? requested : 1;
  const offset = (page - 1) * pageSize;
  const { data, error } = await db.from("practice_evidence")
    .select("id,title,description,evidence_type,completed_on,external_url,confidence,activity_id,activities(title)")
    .eq("user_id", user.id).eq("goal_id", id).order("completed_on", { ascending: false }).order("id")
    .range(offset, offset + pageSize);
  if (error) throw new Error("Could not load completed outputs");
  if (!data.length && page > 1) redirect(path);
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/dashboard" className="text-link">Learning dashboard</Link></nav>
    <h1>Completed outputs</h1>
    <p className="intro">{goal.title}</p>
    <Link href={path + "/new"} prefetch={false} className="text-link">Record an output</Link>
    {!data.length && <p className="intro">Record an exercise, project, or other work you completed for this goal.</p>}
    {data.slice(0, pageSize).map(item => <article key={item.id} className="goal-card">
      <p className="goal-skill">{item.evidence_type} · <time dateTime={item.completed_on}>{item.completed_on}</time></p>
      <h2>{item.title}</h2>
      <p className="activity-notes">{item.description}</p>
      {item.confidence !== null && <p>Self-rated confidence · {item.confidence} of 5</p>}
      {item.activities && <p>Related activity · <Link href={"/goals/" + id + "/activities/" + item.activity_id}
        className="text-link">{item.activities.title}</Link></p>}
      <div className="goal-links">
        {item.external_url && <a href={item.external_url} rel="noreferrer" className="text-link goal-action">View work</a>}
        <Link href={path + "/" + item.id} className="text-link goal-action" aria-label={"Edit " + item.title}>Edit output</Link>
      </div>
    </article>)}
    {(page > 1 || data.length > pageSize) && <nav className="workspace-nav" aria-label="Output pages">
      {page > 1 && <Link href={path + "?page=" + (page - 1)} className="text-link">Newer outputs</Link>}
      {data.length > pageSize && <Link href={path + "?page=" + (page + 1)} className="text-link">Older outputs</Link>}
    </nav>}
  </section>;
}
