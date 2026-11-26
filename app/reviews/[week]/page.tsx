import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WeeklyReviewForm } from "@/components/weekly-review-form";
import { learnerSession } from "@/lib/supabase/server";
import { reviewMonday, reviewPrompts } from "@/lib/weekly-review";

export const metadata = { title: "Weekly review" };

export default async function Review({ params, searchParams }: {
  params: Promise<{ week: string }>; searchParams: Promise<{ edit?: string }>;
}) {
  const { db, user } = await learnerSession("read");
  const { week } = await params;
  const editing = (await searchParams).edit === "1";
  const back = <Link href="/reviews" className="text-link">Weekly reviews</Link>;
  const profile = await db.from("profiles").select("timezone,updated_at").eq("id", user.id).maybeSingle();
  if (profile.error) throw new Error("Could not load profile");
  if (!profile.data) return <section className="profile-panel stack review-page">{back}<h1>Weekly review</h1>
    <p>Save your profile and timezone before starting a review.</p><Link href="/profile" className="text-link">Open profile</Link></section>;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: profile.data.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (week === "current") redirect("/reviews/" + reviewMonday(today));
  const monday = reviewMonday(week);
  if (!monday) notFound();
  if (week !== monday) redirect("/reviews/" + monday);
  const saved = await db.from("weekly_reviews").select("*").eq("user_id", user.id).eq("week_start", week).maybeSingle();
  if (saved.error) throw new Error("Could not load weekly review");
  const review = saved.data;
  if (!review && week > today) return <section className="profile-panel stack review-page">{back}<h1>Weekly review</h1>
    <p>This week has not started yet. Choose this week or an earlier one.</p></section>;
  const summary = review?.summary ?? (await db.rpc("weekly_learning_summary", { p_day: week }).maybeSingle()).data;
  if (!summary) throw new Error("Could not load weekly figures");
  const timezone = review?.timezone ?? profile.data.timezone;
  return <section className="profile-panel stack review-page">{back}
    <h1>{review && !editing ? "Saved weekly review" : "Weekly review"}</h1>
    <section className="weekly-panel" aria-labelledby="review-summary">
      <h2 id="review-summary">Activity summary</h2>
      <p>{summary.week_start} – {summary.week_end} · {timezone} · All goals</p>
      {review && <p>As recorded on {new Intl.DateTimeFormat("en-GB", { timeZone: timezone, dateStyle: "long" }).format(new Date(review.captured_at))}.</p>}
      <dl className="week-metrics">
        <div><dt>Learning sessions</dt><dd>{summary.sessions}</dd></div>
        <div><dt>Practice sessions</dt><dd>{summary.practice_sessions}</dd></div>
        <div><dt>Completed outputs</dt><dd>{summary.completed_outputs}</dd></div>
      </dl>
      <p>{summary.timed_sessions ? summary.recorded_minutes + " min recorded across " + summary.timed_sessions + " of " + summary.sessions + (summary.sessions === 1 ? " session." : " sessions.") : "No duration recorded."}</p>
      {summary.sessions === 0 && <p>{review ? "No sessions were logged when you saved this review." : "No sessions logged. You can still write a review from memory."}</p>}
    </section>
    {review && !editing ? <>
      <h2>Personal reflection</h2>
      <dl className="stack">{reviewPrompts.map(([name, label]) => <div key={name}>
        <dt><strong>{label}</strong></dt><dd className="activity-notes">{review[name] || "Left blank"}</dd>
      </div>)}</dl>
      <h2>Next action</h2><p className="activity-notes">{review.next_action}</p>
      <Link className="text-link" href={"/reviews/" + week + "?edit=1"}>Edit review</Link>
    </> : <WeeklyReviewForm key={week} summary={summary} timezone={timezone} version={review?.updated_at ?? null} planVersion={week === reviewMonday(today) ? profile.data.updated_at : null} initial={review ?? undefined} />}
  </section>;
}
