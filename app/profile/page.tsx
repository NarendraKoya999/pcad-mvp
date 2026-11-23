import Link from "next/link";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";
import { ProfileForm, SignOut } from "@/components/profile-form";

export const metadata = { title: "Your profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const db = await sessionClient("read");
  const { data: { user }, error: authError } = await db.auth.getUser();
  if (authError && (!authError.status || authError.status >= 500)) throw new Error("Profile service unavailable");
  if (!user) redirect("/sign-in");
  const { data: profile, error } = await db.from("profiles").select("display_name, timezone").eq("id", user.id).maybeSingle();
  if (error) throw new Error("Could not load profile");
  return <section className="profile-panel">
    <div className="profile-heading"><h1>Your profile.</h1><SignOut /></div>
    <p className="intro">Signed in as {user.email}</p>
    <Link href="/dashboard" className="text-link">Learning dashboard</Link>
    <ProfileForm profile={profile} />
  </section>;
}
