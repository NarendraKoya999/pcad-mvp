// Version 1 of the reflection questionnaire. Persist codes so wording can evolve independently.
export const questionnaireVersion = 1;
export const prompts = {
  intention: "What was your intention for this activity?",
  understanding: "What did you understand or accomplish?",
  difficulty: "What made this activity difficult?",
  practical_action: "What practical action did you complete?",
  improvement: "What would you do differently next time?",
  information_sought: "What information were you still looking for before starting practice?",
  next_action: "What was the next action you considered taking?",
  practice_context: "Was practice unnecessary for this session, or was something preventing you from starting?",
} as const;

export const choices = {
  intention: {
    career_goal: "Progress toward a career goal", explore: "Explore a new topic",
    solve_problem: "Solve a specific problem", trend: "Follow an interesting trend", other: "Other",
  },
  difficulty: {
    unclear: "Unclear next step", content: "Difficulty understanding content", distractions: "Distractions",
    time_energy: "Insufficient time or energy", resources: "Too many resource choices", none: "No major difficulty", other: "Other",
  },
  practical_action: {
    none: "No practical activity", exercise: "Small exercise", task: "Completed task",
    project: "Working project output", other: "Other",
  },
} as const;

export function followUps(difficulty: string, practicalAction: string) {
  return {
    information_sought: difficulty === "resources",
    next_action: difficulty === "unclear",
    practice_context: practicalAction === "none",
  };
}

export type ReflectionAnswers = {
  [K in keyof typeof choices]: keyof (typeof choices)[K];
} & {
  understanding: string;
  improvement: string | null;
  information_sought: string | null;
  next_action: string | null;
  practice_context: string | null;
};
