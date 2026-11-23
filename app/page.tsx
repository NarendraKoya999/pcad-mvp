import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function Home() {
  const jar = await cookies();
  // Only a routing hint. The dashboard independently verifies the identity.
  redirect(jar.getAll().some(cookie => cookie.name.startsWith("sb-")) ? "/dashboard" : "/sign-in");
}
