import type { ReviewAnswers } from "@/lib/weekly-review";
import type { EvidenceFields } from "@/lib/evidence";
import type { ReflectionAnswers } from "@/lib/reflection";
import type { ActivityType } from "@/lib/activity";

import type { Choice, ResourceType } from "@/lib/resource";

export type Resource = {
  id: string;
  user_id: string;
  title: string;
  resource_type: ResourceType;
  url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type WeeklySummary = {
  week_start: string;
  week_end: string;
  sessions: number;
  recorded_minutes: number | null;
  timed_sessions: number;
  practice_sessions: number;
  completed_outputs: number;
  completed_reflections: number;
  by_type: Partial<Record<ActivityType, number>>;
};

export type WeeklyReview = ReviewAnswers & {
  user_id: string;
  week_start: string;
  timezone: string;
  summary: WeeklySummary;
  captured_at: string;
  metrics_version: number;
  updated_at: string;
};

type Profile = {
  id: string;
  next_action: string;
  display_name: string;
  timezone: string;
  created_at: string;
  updated_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  title: string;
  skill_category: string;
  target_outcome: string;
  description: string | null;
  start_date: string;
  target_date: string | null;
  status: "active" | "paused" | "completed" | "archived";
  is_first_goal: boolean;
  creation_token: string | null;
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: string;
  user_id: string;
  goal_id: string;
  creation_token: string;
  title: string;
  activity_type: ActivityType;
  resource_id: string | null;
  activity_date: string;
  duration_minutes: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type ActivityFields = Pick<Activity, "title" | "activity_type" | "activity_date"> &
  Partial<Pick<Activity, "duration_minutes" | "notes" | "resource_id">>;

export type Reflection = ReflectionAnswers & {
  activity_id: string;
  user_id: string;
  submission_token: string;
  questionnaire_version: number;
  created_at: string;
  updated_at: string;
};

export type Evidence = EvidenceFields & {
  id: string;
  user_id: string;
  goal_id: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      weekly_reviews: {
        Row: WeeklyReview;
        Insert: ReviewAnswers & Pick<WeeklyReview, "week_start" | "timezone" | "summary">;
        Update: Partial<ReviewAnswers>;
        Relationships: [];
      };
      practice_evidence: {
        Row: Evidence;
        Insert: EvidenceFields & Pick<Evidence, "id" | "goal_id">;
        Update: Partial<EvidenceFields>;
        Relationships: [{
          foreignKeyName: "evidence_activity_fk";
          columns: ["user_id", "goal_id", "activity_id"];
          isOneToOne: false;
          referencedRelation: "activities";
          referencedColumns: ["user_id", "goal_id", "id"];
        }];
      };
      reflections: {
        Row: Reflection;
        Insert: ReflectionAnswers & Pick<Reflection, "activity_id" | "submission_token">;
        Update: Partial<ReflectionAnswers>;
        Relationships: [{
          foreignKeyName: "reflections_activity_fk";
          columns: ["user_id", "activity_id"];
          isOneToOne: true;
          referencedRelation: "activities";
          referencedColumns: ["user_id", "id"];
        }];
      };
      resources: {
        Row: Resource;
        Insert: Pick<Resource, "title" | "resource_type"> & Partial<Pick<Resource, "id" | "url" | "notes">>;
        Update: Partial<Pick<Resource, "title" | "resource_type" | "url" | "notes">>;
        Relationships: [];
      };
      goal_resources: {
        Row: { user_id: string; goal_id: string; resource_id: string };
        Insert: { goal_id: string; resource_id: string };
        Update: never;
        Relationships: [];
      };
      activities: {
        Row: Activity;
        Insert: ActivityFields & Pick<Activity, "goal_id" | "creation_token">;
        Update: Partial<ActivityFields>;
        Relationships: [{
          foreignKeyName: "activities_user_id_goal_id_fkey";
          columns: ["user_id", "goal_id"];
          isOneToOne: false;
          referencedRelation: "goals";
          referencedColumns: ["user_id", "id"];
        }];
      };
      goals: {
        Row: Goal;
        Insert: Pick<Goal, "title" | "skill_category" | "target_outcome" | "start_date"> &
          Partial<Pick<Goal, "target_date" | "is_first_goal" | "description" | "creation_token">>;
        Update: Partial<Pick<Goal, "title" | "skill_category" | "target_outcome" | "description" |
          "start_date" | "target_date" | "status">>;
        Relationships: [];
      };
      profiles: {
        Row: Profile;
        Insert: Pick<Profile, "display_name"> & Partial<Pick<Profile, "timezone">>;
        Update: Partial<Pick<Profile, "display_name" | "timezone" | "next_action">>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      save_weekly_review: {
        Args: { p_week: string; p_timezone: string; p_summary: WeeklySummary; p_answers: ReviewAnswers;
          p_version: string | null; p_plan_version: string | null };
        Returns: boolean;
      };
      weekly_learning_summary: {
        Args: { p_day?: string; p_goal?: string };
        Returns: WeeklySummary[];
      };
      save_learning_resource: {
        Args: { p_id: string; p_title: string; p_type: ResourceType; p_url: string | null;
          p_notes: string | null; p_goals: string[]; p_version: string | null };
        Returns: boolean;
      };
      learning_resources: { Args: { p_goal?: string }; Returns: Resource[] };
      resource_goal_choices: { Args: { p_resource?: string }; Returns: (Choice & { assigned: boolean })[] };
      create_first_goal: {
        Args: {
          p_display_name: string;
          p_timezone: string;
          p_title: string;
          p_skill_category: string;
          p_target_outcome: string;
          p_start_date: string;
          p_target_date?: string;
        };
        Returns: undefined;
      };
    };
  };
};
