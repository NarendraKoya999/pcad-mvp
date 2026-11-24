export const activityTypes = [
  "Watching", "Reading", "Listening", "Researching", "Practicing", "Building", "Revising", "Other",
] as const;
export type ActivityType = (typeof activityTypes)[number];

export const activityGroup: Record<ActivityType, string> = {
  Watching: "Consumption", Reading: "Consumption", Listening: "Consumption", Researching: "Consumption",
  Practicing: "Practice", Building: "Practice", Revising: "Revising", Other: "Other",
};

export function activityLabel(type: ActivityType) {
  return activityGroup[type] === type ? type : type + " · " + activityGroup[type];
}
