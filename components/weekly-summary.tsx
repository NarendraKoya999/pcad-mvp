import { ActivityDistribution } from "./activity-distribution";
import Link from "next/link";
import type { WeeklySummary } from "@/lib/supabase/database";
import type { Choice } from "@/lib/resource";
import { activityTypes } from "@/lib/activity";

export function WeeklyOverview({ summary, timezone, goals, selectedGoal }: {
  summary: WeeklySummary; timezone: string; goals: Choice[]; selectedGoal?: string;
}) {
  const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const date = (iso: string) => format.format(new Date(iso + "T00:00:00Z"));
  return <section className="weekly-panel" aria-labelledby="weekly-summary">
    <h2 id="weekly-summary">This week</h2>
    <p className="goal-skill">{date(summary.week_start)} – {date(summary.week_end)} · {timezone}</p>
    <form action="/dashboard" className="dashboard-filter">
      <div className="field"><label htmlFor="dashboard-goal">Goal for summary and timeline</label>
        <select key={selectedGoal ?? ""} id="dashboard-goal" name="goal" defaultValue={selectedGoal ?? ""}>
          <option value="">All goals</option>
          {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
        </select></div>
      <button className="text-link" type="submit">Apply goal filter</button>
    </form>
    <dl className="week-metrics">
      <div><dt>Learning sessions</dt><dd>{summary.sessions}</dd></div>
      <div><dt>Practice sessions</dt><dd>{summary.practice_sessions}</dd></div>
      <div><dt>Completed outputs</dt><dd>{summary.completed_outputs}</dd></div>
      <div><dt>Completed reflections</dt><dd>{summary.completed_reflections}</dd></div>
    </dl>
    <p>{summary.timed_sessions ? summary.recorded_minutes + " min recorded across " + summary.timed_sessions + " of " + summary.sessions + (summary.sessions === 1 ? " session." : " sessions.") : "No duration recorded."}</p>
    {summary.sessions === 0 && <p className="week-empty">Log an activity from its goal’s activity history to see it here.</p>}
    <h3 className="distribution-title">Sessions by activity type</h3>
    {summary.sessions > 0 && <ActivityDistribution counts={summary.by_type} />}
    <details className="week-distribution">
      <summary>View session counts</summary>
      <table><caption className="sr-only">Session counts this week</caption>
        <thead><tr><th scope="col">Activity type</th><th scope="col">Sessions</th></tr></thead>
        <tbody>{activityTypes.map(type => <tr key={type}><th scope="row">{type}</th><td>{summary.by_type[type] ?? 0}</td></tr>)}</tbody>
      </table>
    </details>
    <Link href="/reflections" className="text-link">Review recent reflections</Link>
  </section>;
}
