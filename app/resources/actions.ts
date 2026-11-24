"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { invalid, type FormState } from "@/lib/forms";
import { resourceTypes } from "@/lib/resource";
import { resourceSession } from "@/lib/resource-data";

const fields = z.object({
  title: z.string().trim().min(1, "Enter a resource title.").max(160),
  resource_type: z.enum(resourceTypes, "Choose a source type."),
  url: z.string().trim().max(2048).pipe(z.union([z.literal(""), z.url({
    protocol: /^https?$/, error: "Enter a web address starting with https:// or http://.",
  }).refine(value => /^https?:\/\//i.test(value), "Enter a full web address.")])),
  notes: z.string().trim().max(4000),
  goals: z.array(z.uuid("Choose an available goal.")),
});

export async function saveResource(id: string, version: string | null, _: FormState, form: FormData): Promise<FormState> {
  const { db, user } = await resourceSession("write");
  let saved;
  if (form.get("intent") === "remove") {
    if (!version || form.get("confirm") !== "yes") return { error: "Confirm removal of this resource." };
    const result = await db.from("resources").delete().eq("user_id", user.id).eq("id", id)
      .eq("updated_at", version).select("id").maybeSingle();
    if (result.error) return { error: "Could not remove the resource. Try again." };
    saved = !!result.data;
  } else {
    const parsed = fields.safeParse({ ...Object.fromEntries(form), goals: form.getAll("goals") });
    if (!parsed.success) return invalid(parsed.error);
    const v = parsed.data;
    const result = await db.rpc("save_learning_resource", { p_id: id, p_version: version, p_title: v.title,
      p_type: v.resource_type, p_url: v.url || null, p_notes: v.notes || null, p_goals: v.goals });
    if (result.error) return { error: result.error.code === "23503" ? "A selected goal is unavailable. Reload your goals and try again."
      : "Could not save the resource. Try again." };
    saved = result.data;
  }
  if (!saved) return { error: "This resource changed or was removed. Reopen it to see the latest version.",
    next: { href: "/resources", label: "View saved resources" } };
  revalidatePath("/resources", "layout");
  revalidatePath("/goals/[id]/activities", "layout");
  redirect("/resources");
}
