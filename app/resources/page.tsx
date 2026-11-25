import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { resourceTypes } from "@/lib/resource";
import { goalChoices } from "@/lib/resource-data";
import { learnerSession } from "@/lib/supabase/server";

export const metadata = { title: "Saved resources" };
const pageSize = 20;

export default async function ResourcesPage({ searchParams }: {
  searchParams: Promise<{ type?: string; goal?: string; page?: string }>;
}) {
  const filters = await searchParams;
  const type = z.enum(resourceTypes).safeParse(filters.type).data;
  const goal = z.uuid().safeParse(filters.goal).data;
  const requested = Number(filters.page);
  const page = Number.isSafeInteger(requested) && requested > 0 && requested < 1000000 ? requested : 1;
  const { db } = await learnerSession("read");
  let query = db.rpc("learning_resources", goal ? { p_goal: goal } : {});
  if (type) query = query.eq("resource_type", type);
  const start = (page - 1) * pageSize;
  const [result, goals] = await Promise.all([
    query.order("created_at", { ascending: false }).order("id").range(start, start + pageSize),
    goalChoices(db),
  ]);
  if (result.error) throw new Error("Could not load saved resources");
  function pageLink(n: number) {
    const query = new URLSearchParams();
    if (type) query.set("type", type);
    if (goal) query.set("goal", goal);
    if (n > 1) query.set("page", String(n));
    return "/resources" + (query.size ? "?" + query : "");
  }
  if (page > 1 && !result.data.length) redirect(pageLink(1));
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/dashboard" className="text-link">Learning dashboard</Link></nav>
    <h1>Saved resources</h1>
    <Link href="/resources/new" prefetch={false} className="text-link goal-action">Add a resource</Link>
    <form className="stack resource-filters" action="/resources">
      <div className="field"><label htmlFor="type">Source type</label>
        <select name="type" id="type" defaultValue={type ?? ""} key={type ?? ""}>
          <option value="">All types</option>{resourceTypes.map(t => <option key={t}>{t}</option>)}
        </select></div>
      <div className="field"><label htmlFor="goal">Goal</label>
        <select name="goal" id="goal" defaultValue={goal ?? ""} key={goal ?? ""}>
          <option value="">All goals</option>{goals.map(g => <option value={g.id} key={g.id}>{g.title}</option>)}
        </select></div>
      <button type="submit" className="text-link">Apply filters</button>
    </form>
    {(type || goal) && <Link href="/resources" className="text-link goal-action">Clear filters</Link>}
    {!result.data.length && <p className="intro">{type || goal ? "No resources match these filters." : "Save your first book, tutorial or other learning source."}</p>}
    {result.data.slice(0, pageSize).map(r => <article className="goal-card" key={r.id}>
      <p className="goal-skill">{r.resource_type}</p><h2>{r.title}</h2>
      {r.notes && <p className="activity-notes">{r.notes}</p>}
      <div className="goal-links">
        {r.url && <a className="text-link goal-action" href={r.url} rel="noreferrer">Open source</a>}
        <Link className="text-link goal-action" href={"/resources/" + r.id} aria-label={"Edit " + r.title}>Edit resource</Link>
      </div>
    </article>)}
    {(page > 1 || result.data.length > pageSize) && <nav className="workspace-nav" aria-label="Resource pages">
      {page > 1 && <Link href={pageLink(page - 1)} className="text-link">Newer resources</Link>}
      {result.data.length > pageSize && <Link href={pageLink(page + 1)} className="text-link">Older resources</Link>}
    </nav>}
  </section>;
}
