import Link from "next/link";
import { redirect } from "next/navigation";
import { learnerSession } from "@/lib/supabase/server";

export const metadata = { title: "My reflections" };
const pageSize = 20;

export default async function ReflectionsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const requested = Number((await searchParams).page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 && requested < 1000000 ? requested : 1;
  const offset = (page - 1) * pageSize;
  const { db, user } = await learnerSession("read");
  const { data, error } = await db.from("reflections")
    .select("activity_id, understanding, activities!inner(title, activity_date)").eq("user_id", user.id)
    .order("updated_at", { ascending: false }).order("activity_id").range(offset, offset + pageSize);
  if (error) throw new Error("Could not load reflections");
  if (page > 1 && !data.length) redirect("/reflections");
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/dashboard" className="text-link">Learning dashboard</Link></nav>
    <h1>My reflections</h1>
    {!data.length && <p className="intro">Open an activity in a goal’s history and choose Reflect to write your first reflection.</p>}
    {data.slice(0, pageSize).map(r => <article className="goal-card" key={r.activity_id}>
      <p className="goal-skill">Activity on <time dateTime={r.activities.activity_date}>{r.activities.activity_date}</time></p>
      <h2>{r.activities.title}</h2>
      <p className="activity-notes">{r.understanding}</p>
      <Link href={"/reflections/" + r.activity_id} className="text-link goal-action"
        aria-label={"Review reflection on " + r.activities.title}>Review reflection</Link>
    </article>)}
    {(page > 1 || data.length > pageSize) && <nav className="workspace-nav" aria-label="Reflection pages">
      {page > 1 && <Link href={"/reflections?page=" + (page - 1)} className="text-link">Newer reflections</Link>}
      {data.length > pageSize && <Link href={"/reflections?page=" + (page + 1)} className="text-link">Older reflections</Link>}
    </nav>}
  </section>;
}
