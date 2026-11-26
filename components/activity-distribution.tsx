"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { activityTypes } from "@/lib/activity";
import type { WeeklySummary } from "@/lib/supabase/database";

export function ActivityDistribution({ counts }: { counts: WeeklySummary["by_type"] }) {
  const data = activityTypes.map(type => ({ type, sessions: counts[type] ?? 0 }));
  return <div className="activity-distribution" aria-hidden="true">
    <ResponsiveContainer width="100%" height={216} minWidth={0}>
      <BarChart data={data} layout="vertical" accessibilityLayer={false} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke="#c8d3c6" />
        <XAxis type="number" allowDecimals={false} domain={[0, (max: number) => Math.max(1, max)]} fontSize={11}/>
        <YAxis type="category" dataKey="type" width={88} tickLine={false} axisLine={false} fontSize={12} interval={0}/>
        <Bar dataKey="sessions" fill="#315e49" barSize={12} isAnimationActive={false}/>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}
