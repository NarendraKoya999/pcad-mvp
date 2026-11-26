import { Fragment } from "react";
import Link from "next/link";
import { z } from "zod";
import { NextActionForm } from "@/components/next-action-form";
import { WeeklyOverview } from "@/components/weekly-summary";
import { goalChoices } from "@/lib/resource-data";
import { redirect } from "next/navigation";
import { activityLabel } from "@/lib/activity";
import { FirstGoalForm } from "@/components/first-goal-form";
import { SignOut } from "@/components/profile-form";
import { sessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Learning dashboard" };

const pageSize = 12;

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ page?: string; goal?: string }>;
}) {
  const params = await searchParams;
  const selectedGoal = z.uuid().safeParse(params.goal).data;
  const requestedPage = Number(params.page ?? 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage < 1000000 ? requestedPage : 1;
  const offset = (page - 1) * pageSize;
  const db = await sessionClient("read");
  const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) throw new Error("Account service unavailable");
  if (!user) redirect("/sign-in");

  let timeline = db.from("activities").select("id, goal_id, title, activity_date, activity_type, goals!inner(title)").eq("user_id", user.id);
  if (selectedGoal) timeline = timeline.eq("goal_id", selectedGoal);
  const [goalResult, profileResult, recent, outputs, weekly, picker] = await Promise.all([
    db.from("goals").select("id, title, skill_category, target_outcome, description, start_date, target_date, status")
      .eq("user_id", user.id).order("status").order("created_at", { ascending: false }).order("id", { ascending: false })
      .range(offset, offset + pageSize),
    db.from("profiles").select("display_name, timezone, next_action, updated_at").eq("id", user.id).maybeSingle(),
    timeline.order("activity_date", { ascending: false }).order("id", { ascending: false }).limit(5),
    db.from("practice_evidence").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    page === 1 ? db.rpc("weekly_learning_summary", selectedGoal ? { p_goal: selectedGoal } : {}).maybeSingle() : null,
    page === 1 ? goalChoices(db) : [],
  ]);
  const goals = goalResult.data ?? [];
  const failed = goalResult.error || profileResult.error;
  if (!failed && !goals.length && page > 1) redirect("/dashboard");
  if (!failed && page === 1 && selectedGoal && !picker.some(g => g.id === selectedGoal)) redirect("/dashboard");
  function goalPage(n: number) {
    const query = new URLSearchParams({ page: String(n) });
    if (selectedGoal) query.set("goal", selectedGoal);
    return "/dashboard?" + query;
  }
  return <section className="profile-panel">
    <nav className="workspace-nav" aria-label="Account">
      <Link href="/profile" className="text-link">Your profile</Link>
      <Link href="/resources" className="text-link">Saved resources</Link>
      <Link href="/reflections" className="text-link">My reflections</Link>
      <Link href="/reviews" className="text-link">Weekly reviews</Link>
      <SignOut />
    </nav>
    {failed ? <>
      <h1>Learning dashboard</h1>
      <p className="intro" role="alert">Your learning information could not be loaded.</p>
      <a href="/dashboard" className="text-link">Reload dashboard</a>
    </> : goals.length ? <>
      <h1>Learning dashboard</h1>
      {page === 1 && (weekly?.data && profileResult.data ? <>
        <WeeklyOverview summary={weekly.data} timezone={profileResult.data.timezone} goals={picker} selectedGoal={selectedGoal} />
        <NextActionForm initial={profileResult.data.next_action} version={profileResult.data.updated_at} />
      </> : <p role="alert" className="notice error">Your weekly summary could not be loaded.</p>)}
      {outputs.error || outputs.count === null
        ? <p role="alert">The completed output count could not be loaded.</p>
        : <p className="goal-action">Completed outputs across all goals · {outputs.count}</p>}
      <div><Link href="/goals/new" prefetch={false} className="text-link goal-action">Add a goal</Link></div>
      {goals.slice(0, pageSize).map((goal, index) => <Fragment key={goal.id}>
        {(index === 0 || (goals[index - 1].status === "active" && goal.status !== "active")) &&
          <h2 className="goal-group-title">{goal.status === "active" ? "Active goals" : "Other goals"}</h2>}
        <section className="goal-card" aria-label={goal.title}>
        <p className="goal-skill">{goal.skill_category} · {goal.status}</p>
        <h2>{goal.title}</h2>
        <p>{goal.target_outcome}</p>
        {goal.description && <p className="goal-description">{goal.description}</p>}
        <dl><dt>Start date</dt><dd>{goal.start_date}</dd>
          {goal.target_date && <><dt>Target date</dt><dd>{goal.target_date}</dd></>}</dl>
        <div className="goal-links"><Link href={"/goals/" + goal.id + "/activities"} className="text-link goal-action"
          aria-label={"Activity history for " + goal.title}>Activity history</Link>
        <Link href={"/goals/" + goal.id + "/outputs"} className="text-link goal-action"
          aria-label={"Completed outputs for " + goal.title}>Completed outputs</Link>
        <Link href={"/goals/" + goal.id} className="text-link goal-action" aria-label={"Edit " + goal.title}>Edit goal</Link></div>
      </section></Fragment>)}
      {(page > 1 || goals.length > pageSize) && <nav className="workspace-nav" aria-label="Goal pages">
        {page > 1 && <Link href={goalPage(page - 1)} className="text-link">Previous goals</Link>}
        {goals.length > pageSize && <Link href={goalPage(page + 1)} className="text-link">More goals</Link>}
      </nav>}
      {page === 1 && (recent.error ? <p role="alert" className="notice error">Recent activities could not be loaded.</p>
        : recent.data?.length ? <section className="goal-card">
          <h2>Recent activities</h2>
          <ul className="stack">{recent.data.map(a => <li key={a.id}>
            <Link className="text-link" href={"/goals/" + a.goal_id + "/activities/" + a.id}>{a.title}</Link>
            <p>{a.goals.title}</p>
            <p>{a.activity_date} · {activityLabel(a.activity_type)}</p>
          </li>)}</ul>
        </section> : <p className="intro">No recent activities. Open a goal’s activity history to log your first session.</p>)}
    </> : <>
      <h1>Create your first goal.</h1>
      <p className="intro">Choose a skill and describe something you want to do with it.</p>
      <FirstGoalForm profile={profileResult.data} today={new Date().toISOString()} />
    </>}
  </section>;
}
