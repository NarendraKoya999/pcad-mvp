import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ResourceForm } from "@/components/resource-form";
import { goalChoices } from "@/lib/resource-data";
import { learnerSession } from "@/lib/supabase/server";

export const metadata = { title: "Learning resource" };

export default async function ResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, user } = await learnerSession("read");
  const creating = id === "new";
  if (!creating && !z.uuid().safeParse(id).success) notFound();
  const result = creating ? null : await db.from("resources").select("*")
    .eq("id", id).eq("user_id", user.id).maybeSingle();
  if (result?.error) throw new Error("Could not load resource");
  if (!creating && !result?.data) notFound();
  const resource = result?.data ?? undefined;
  const goals = await goalChoices(db, resource?.id);
  return <section className="profile-panel">
    <nav className="workspace-nav"><Link href="/resources" className="text-link">Saved resources</Link></nav>
    <h1>{creating ? "Add a resource" : "Edit resource"}</h1>
    {resource?.url && <a className="text-link goal-action" href={resource.url} rel="noreferrer">Open source</a>}
    <ResourceForm key={resource?.updated_at ?? "new"} resource={resource} id={resource?.id ?? randomUUID()} goals={goals} />
  </section>;
}
