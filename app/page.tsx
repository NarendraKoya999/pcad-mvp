import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function Home() {
  const jar = await cookies();
  // Only a routing hint. The profile page independently verifies the identity.
  redirect(jar.getAll().some(cookie => cookie.name.startsWith("sb-")) ? "/profile" : "/sign-in");
}
