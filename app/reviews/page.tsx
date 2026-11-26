import Link from "next/link";
import { redirect } from "next/navigation";
import { learnerSession } from "@/lib/supabase/server";
import { reviewMonday } from "@/lib/weekly-review";

export const metadata = { title: "Weekly reviews" };

export default async function Reviews({ searchParams }: {
  searchParams: Promise<{ day?: string; page?: string }>;
}) {
  const { db, user } = await learnerSession("read");
  const { day, page } = await searchParams;
  const week = day && reviewMonday(day);
  if (week) redirect("/reviews/" + week);
  const number = Number(page ?? 1);
  const current = Number.isSafeInteger(number) && number > 0 && number < 1000000 ? number : 1;
  const offset = (current - 1) * 12;
  const { data, error } = await db.from("weekly_reviews").select("week_start,next_action")
    .eq("user_id", user.id).order("week_start", { ascending: false }).range(offset, offset + 12);
  if (!error && !data?.length && current > 1) redirect("/reviews");
  return <section className="profile-panel stack">
    <Link href="/dashboard" className="text-link">Learning dashboard</Link>
    <h1>Weekly reviews</h1>
    <Link href="/reviews/current" className="text-link">Open this week’s review</Link>
    <form action="/reviews" className="dashboard-filter">
      <div className="field"><label htmlFor="day">Choose a date in another week</label>
        <input id="day" name="day" type="date" required /></div>
      <button type="submit" className="text-link">Open week</button>
    </form>
    {day !== undefined && <p role="alert">Choose a valid date.</p>}
    <h2>Saved reviews</h2>
    {error ? <p role="alert">Your review history could not be loaded. <a href="/reviews" className="text-link">Try again</a></p>
      : data?.length ? <ul className="stack">{data.slice(0, 12).map(review => <li className="goal-card" key={review.week_start}>
        <Link href={"/reviews/" + review.week_start} className="text-link">Week of {review.week_start}</Link>
        <p className="activity-notes">{review.next_action}</p>
      </li>)}</ul> : <p>Your first saved review will appear here.</p>}
    <nav className="workspace-nav" aria-label="Review pages">
      {current > 1 && <Link href={"/reviews?page=" + (current - 1)} className="text-link">Newer reviews</Link>}
      {data && data.length > 12 && <Link href={"/reviews?page=" + (current + 1)} className="text-link">Older reviews</Link>}
    </nav>
  </section>;
}
