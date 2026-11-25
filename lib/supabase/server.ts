import "server-only";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { settings, cookieOptions } from "./config";
import type { Database } from "./database";

export async function sessionClient(mode: "read" | "write") {
  const jar = await cookies();
  const { url, key } = settings();
  return createServerClient<Database>(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        // The proxy persists refreshed cookies before a Server Component reads them.
        if (mode === "write") {
          for (const { name, value, options } of entries) jar.set(name, value, options);
        }
      },
    },
  });
}

// A recovery code authorizes one password update without replacing the browser session.
export function recoveryClient() {
  const { url, key } = settings();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function learnerSession(mode: "read" | "write") {
  const db = await sessionClient(mode);
  const { data: { user }, error } = await db.auth.getUser();
  if (error && (!error.status || error.status >= 500)) throw new Error("Account service unavailable");
  if (!user) redirect("/sign-in");
  return { db, user };
}
