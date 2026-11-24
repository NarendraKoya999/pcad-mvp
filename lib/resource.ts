export const resourceTypes = ["YouTube", "Blog", "Documentation", "Online course", "Book", "AI conversation", "Other"] as const;
export type ResourceType = (typeof resourceTypes)[number];
export type Choice = { id: string; title: string };
