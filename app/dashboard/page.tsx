import Link from "next/link";
import { redirect } from "next/navigation";
import { FirstGoalForm } from "@/components/first-goal-form";
import { SignOut } from "@/components/profile-form";
import { sessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Learning dashboard" };

export default async function DashboardPage() {
  const db = await sessionClient("read");
  const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) throw new Error("Account service unavailable");
  if (!user) redirect("/sign-in");

  const [goalResult, profileResult] = await Promise.all([
    db.from("goals").select("title, skill_category, target_outcome, start_date, target_date, status")
      .eq("user_id", user.id).eq("is_first_goal", true).maybeSingle(),
    db.from("profiles").select("display_name, timezone").eq("id", user.id).maybeSingle(),
  ]);
  const goal = goalResult.data;
  const failed = goalResult.error || profileResult.error;
  return <section className="profile-panel">
    <nav className="workspace-nav" aria-label="Account">
      <Link href="/profile" className="text-link">Your profile</Link>
      <SignOut />
    </nav>
    {failed ? <>
      <h1>Learning dashboard</h1>
      <p className="intro" role="alert">Your learning information could not be loaded.</p>
      <a href="/dashboard" className="text-link">Reload dashboard</a>
    </> : goal ? <>
      <h1>Learning dashboard</h1>
      <section className="goal-card" aria-label="First learning goal">
        <p className="goal-skill">{goal.skill_category} · {goal.status}</p>
        <h2>{goal.title}</h2>
        <p>{goal.target_outcome}</p>
        <dl><dt>Start date</dt><dd>{goal.start_date}</dd>
          {goal.target_date && <><dt>Target date</dt><dd>{goal.target_date}</dd></>}</dl>
      </section>
    </> : <>
      <h1>Create your first goal.</h1>
      <p className="intro">Choose a skill and describe something you want to do with it.</p>
      <FirstGoalForm profile={profileResult.data} today={new Date().toISOString()} />
    </>}
  </section>;
}
